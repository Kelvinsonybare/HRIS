-- =============================================================================
-- Foundation: organizations (tenants), memberships + roles, invitations, audit.
--
-- Security model
--   * Every tenant-owned row carries organization_id.
--   * Row Level Security is enabled on every table; access is decided by
--     membership + role, checked with the SECURITY DEFINER helpers below.
--   * The anon role gets no table access at all.
--   * Writes that must be atomic or that bootstrap trust (creating an
--     organization) go through SECURITY DEFINER functions that re-check auth.
-- =============================================================================

create extension if not exists citext;

-- -----------------------------------------------------------------------------
-- Roles
-- -----------------------------------------------------------------------------
create type public.app_role as enum (
  'owner',          -- Organization Owner / Super Admin
  'hr_admin',       -- HR Admin
  'hr_officer',     -- HR Officer
  'line_manager',   -- Line Manager
  'employee',       -- Employee
  'finance_viewer'  -- Finance / Compensation Viewer (optional)
);

create type public.membership_status as enum ('active', 'suspended');

-- -----------------------------------------------------------------------------
-- Shared trigger: updated_at
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Organizations
-- Fields mirror the Figma "Organization Information" frame as described in the
-- build brief. Several are nullable until setup is complete (save-and-resume).
-- -----------------------------------------------------------------------------
create table public.organizations (
  id                  uuid primary key default gen_random_uuid(),
  name                text not null check (char_length(name) between 2 and 200),
  slug                citext not null unique check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])$'),
  company_type        text,
  company_start_date  date,
  number_of_branches  integer check (number_of_branches is null or number_of_branches >= 0),
  primary_phone       text,
  secondary_phone     text,
  company_email       citext,
  company_website     text,
  country             text,
  state               text,
  city                text,
  headquarters_address text,
  vision              text,
  mission             text,
  logo_path           text,                 -- private storage object path
  setup_step          smallint not null default 1 check (setup_step between 1 and 3),
  setup_completed_at  timestamptz,
  created_by          uuid references auth.users (id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  archived_at         timestamptz
);

create trigger organizations_updated_at
  before update on public.organizations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Memberships
-- -----------------------------------------------------------------------------
create table public.organization_members (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  role            public.app_role not null,
  status          public.membership_status not null default 'active',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (organization_id, user_id)
);

create index organization_members_user_idx on public.organization_members (user_id);

create trigger organization_members_updated_at
  before update on public.organization_members
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Authorization helpers.
-- SECURITY DEFINER so policies on organization_members do not recurse.
-- -----------------------------------------------------------------------------
create or replace function public.is_org_member(org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_members m
    where m.organization_id = org
      and m.user_id = auth.uid()
      and m.status = 'active'
  );
$$;

create or replace function public.has_org_role(org uuid, roles public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organization_members m
    where m.organization_id = org
      and m.user_id = auth.uid()
      and m.status = 'active'
      and m.role = any (roles)
  );
$$;

revoke all on function public.is_org_member(uuid) from public, anon;
revoke all on function public.has_org_role(uuid, public.app_role[]) from public, anon;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_org_role(uuid, public.app_role[]) to authenticated;

-- Guard: an organization must always keep at least one active owner.
create or replace function public.ensure_an_owner_remains()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  org uuid := coalesce(old.organization_id, new.organization_id);
begin
  -- Cascading delete of the whole organization is allowed.
  if tg_op = 'DELETE'
     and not exists (select 1 from public.organizations o where o.id = org) then
    return old;
  end if;

  if old.role = 'owner' and old.status = 'active'
     and (tg_op = 'DELETE' or new.role <> 'owner' or new.status <> 'active') then
    if not exists (
      select 1 from public.organization_members m
      where m.organization_id = org
        and m.id <> old.id
        and m.role = 'owner'
        and m.status = 'active'
    ) then
      raise exception 'An organization must keep at least one active owner'
        using errcode = 'P0001';
    end if;
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger organization_members_keep_owner
  before update or delete on public.organization_members
  for each row execute function public.ensure_an_owner_remains();

-- -----------------------------------------------------------------------------
-- Invitations (token is stored hashed; the raw token only travels by email)
-- -----------------------------------------------------------------------------
create table public.organization_invitations (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  email           citext not null,
  role            public.app_role not null,
  token_hash      text not null unique,
  invited_by      uuid references auth.users (id) on delete set null,
  expires_at      timestamptz not null,
  accepted_at     timestamptz,
  revoked_at      timestamptz,
  created_at      timestamptz not null default now()
);

create unique index organization_invitations_open_email_idx
  on public.organization_invitations (organization_id, email)
  where accepted_at is null and revoked_at is null;

-- -----------------------------------------------------------------------------
-- Audit events (append-only)
-- -----------------------------------------------------------------------------
create table public.audit_events (
  id              bigint generated always as identity primary key,
  organization_id uuid not null references public.organizations (id) on delete cascade,
  actor_id        uuid references auth.users (id) on delete set null,
  action          text not null,           -- e.g. insert / update / delete / export / approve
  entity_type     text not null,           -- table or domain name
  entity_id       uuid,
  before_data     jsonb,
  after_data      jsonb,
  created_at      timestamptz not null default now()
);

create index audit_events_org_created_idx
  on public.audit_events (organization_id, created_at desc);

-- Generic row audit trigger. Attach to any tenant table with organization_id
-- (or to organizations itself, where id is the tenant id).
create or replace function public.audit_row_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  rec  jsonb := to_jsonb(coalesce(new, old));
  org  uuid;
begin
  if tg_table_name = 'organizations' then
    org := (rec ->> 'id')::uuid;
    -- Deleting an organization cascades its audit events away; nothing to log.
    if tg_op = 'DELETE' then return old; end if;
  else
    org := (rec ->> 'organization_id')::uuid;
    if tg_op = 'DELETE'
       and not exists (select 1 from public.organizations o where o.id = org) then
      return old;
    end if;
  end if;

  insert into public.audit_events
    (organization_id, actor_id, action, entity_type, entity_id, before_data, after_data)
  values (
    org,
    auth.uid(),
    lower(tg_op),
    tg_table_name,
    (rec ->> 'id')::uuid,
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end
  );

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger organizations_audit
  after insert or update or delete on public.organizations
  for each row execute function public.audit_row_change();

create trigger organization_members_audit
  after insert or update or delete on public.organization_members
  for each row execute function public.audit_row_change();

create trigger organization_invitations_audit
  after insert or update or delete on public.organization_invitations
  for each row execute function public.audit_row_change();

-- -----------------------------------------------------------------------------
-- Bootstrap: create an organization and make the caller its owner, atomically.
-- -----------------------------------------------------------------------------
create or replace function public.create_organization(org_name text, org_slug text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid    uuid := auth.uid();
  new_id uuid;
begin
  if uid is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;

  insert into public.organizations (name, slug, created_by)
  values (trim(org_name), lower(trim(org_slug)), uid)
  returning id into new_id;

  insert into public.organization_members (organization_id, user_id, role)
  values (new_id, uid, 'owner');

  return new_id;
end;
$$;

revoke all on function public.create_organization(text, text) from public, anon;
grant execute on function public.create_organization(text, text) to authenticated;

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.organizations            enable row level security;
alter table public.organization_members     enable row level security;
alter table public.organization_invitations enable row level security;
alter table public.audit_events             enable row level security;

-- organizations: members read; owner / HR admin edit; no direct insert/delete
-- (insert via create_organization; deletion is an owner-only server operation).
create policy organizations_select on public.organizations
  for select to authenticated
  using (public.is_org_member(id));

create policy organizations_update on public.organizations
  for update to authenticated
  using (public.has_org_role(id, array['owner', 'hr_admin']::public.app_role[]))
  with check (public.has_org_role(id, array['owner', 'hr_admin']::public.app_role[]));

-- memberships: a user sees their own memberships; owners and HR admins see
-- the organization's member list; only owners change memberships.
create policy organization_members_select on public.organization_members
  for select to authenticated
  using (
    user_id = auth.uid()
    or public.has_org_role(organization_id, array['owner', 'hr_admin']::public.app_role[])
  );

create policy organization_members_insert on public.organization_members
  for insert to authenticated
  with check (public.has_org_role(organization_id, array['owner']::public.app_role[]));

create policy organization_members_update on public.organization_members
  for update to authenticated
  using (public.has_org_role(organization_id, array['owner']::public.app_role[]))
  with check (public.has_org_role(organization_id, array['owner']::public.app_role[]));

create policy organization_members_delete on public.organization_members
  for delete to authenticated
  using (public.has_org_role(organization_id, array['owner']::public.app_role[]));

-- invitations: owners manage all invitations; HR admins may manage
-- invitations for non-privileged roles. Accepting is done server-side.
create policy organization_invitations_select on public.organization_invitations
  for select to authenticated
  using (public.has_org_role(organization_id, array['owner', 'hr_admin']::public.app_role[]));

create policy organization_invitations_insert on public.organization_invitations
  for insert to authenticated
  with check (
    public.has_org_role(organization_id, array['owner']::public.app_role[])
    or (
      public.has_org_role(organization_id, array['hr_admin']::public.app_role[])
      and role in ('hr_officer', 'line_manager', 'employee')
    )
  );

create policy organization_invitations_update on public.organization_invitations
  for update to authenticated
  using (
    public.has_org_role(organization_id, array['owner']::public.app_role[])
    or (
      public.has_org_role(organization_id, array['hr_admin']::public.app_role[])
      and role in ('hr_officer', 'line_manager', 'employee')
    )
  )
  with check (
    public.has_org_role(organization_id, array['owner']::public.app_role[])
    or (
      public.has_org_role(organization_id, array['hr_admin']::public.app_role[])
      and role in ('hr_officer', 'line_manager', 'employee')
    )
  );

-- audit: read-only for owners and HR admins; rows are written by triggers.
create policy audit_events_select on public.audit_events
  for select to authenticated
  using (public.has_org_role(organization_id, array['owner', 'hr_admin']::public.app_role[]));

-- -----------------------------------------------------------------------------
-- Grants: no anonymous table access; audit is not writable by clients.
-- -----------------------------------------------------------------------------
revoke all on all tables in schema public from anon;
revoke insert, update, delete, truncate on public.audit_events from authenticated;
revoke insert, delete, truncate on public.organizations from authenticated;
-- Tables created by later migrations (as this role) also start with no anon access.
alter default privileges in schema public revoke all on tables from anon;
