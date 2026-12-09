-- =============================================================================
-- Organization structure: locations/branches, entities, departments, grades,
-- compensation elements. All tenant-scoped, archivable, audited.
--
-- Access: any active member may read structure (it drives dropdowns and the
-- directory); owners and HR admins may write. Compensation elements are
-- readable only by roles that work with compensation.
-- =============================================================================

create type public.record_status as enum ('active', 'inactive');
create type public.compensation_element_type as enum ('earning', 'deduction', 'benefit');
create type public.calculation_basis as enum ('fixed_amount', 'percentage');

-- -----------------------------------------------------------------------------
create table public.locations (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 200),
  is_headquarters boolean not null default false,
  address         text,
  city            text,
  state           text,
  country         text,
  phone           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  archived_at     timestamptz,
  unique (organization_id, id)
);
create unique index locations_name_uq on public.locations (organization_id, lower(name)) where archived_at is null;
create unique index locations_one_hq_uq on public.locations (organization_id) where is_headquarters and archived_at is null;

-- -----------------------------------------------------------------------------
create table public.entities (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 200),
  code            text,
  description     text,
  location_id     uuid,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  archived_at     timestamptz,
  unique (organization_id, id),
  -- composite FK keeps the location inside the same tenant
  foreign key (organization_id, location_id) references public.locations (organization_id, id)
);
create unique index entities_name_uq on public.entities (organization_id, lower(name)) where archived_at is null;
create unique index entities_code_uq on public.entities (organization_id, lower(code)) where code is not null and archived_at is null;

-- -----------------------------------------------------------------------------
create table public.departments (
  id                   uuid primary key default gen_random_uuid(),
  organization_id      uuid not null references public.organizations (id) on delete cascade,
  entity_id            uuid,
  parent_department_id uuid,
  name                 text not null check (char_length(name) between 1 and 200),
  code                 text,
  description          text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  archived_at          timestamptz,
  unique (organization_id, id),
  foreign key (organization_id, entity_id) references public.entities (organization_id, id),
  foreign key (organization_id, parent_department_id) references public.departments (organization_id, id),
  check (parent_department_id is null or parent_department_id <> id)
);
create unique index departments_name_uq
  on public.departments (organization_id, coalesce(entity_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(name))
  where archived_at is null;

-- -----------------------------------------------------------------------------
create table public.employee_grades (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 100),
  code            text,
  level           integer check (level is null or level >= 0),
  description     text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  archived_at     timestamptz,
  unique (organization_id, id)
);
create unique index employee_grades_name_uq on public.employee_grades (organization_id, lower(name)) where archived_at is null;
create unique index employee_grades_code_uq on public.employee_grades (organization_id, lower(code)) where code is not null and archived_at is null;

-- -----------------------------------------------------------------------------
create table public.compensation_elements (
  id                uuid primary key default gen_random_uuid(),
  organization_id   uuid not null references public.organizations (id) on delete cascade,
  name              text not null check (char_length(name) between 1 and 200),
  element_type      public.compensation_element_type not null,
  calculation_basis public.calculation_basis not null,
  -- For percentage elements, which element the percentage applies to.
  -- Business rules for this are an open decision (see DECISIONS.md).
  percentage_of_element_id uuid,
  status            public.record_status not null default 'active',
  description       text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  archived_at       timestamptz,
  unique (organization_id, id),
  foreign key (organization_id, percentage_of_element_id) references public.compensation_elements (organization_id, id),
  check (calculation_basis = 'percentage' or percentage_of_element_id is null)
);
create unique index compensation_elements_name_uq on public.compensation_elements (organization_id, lower(name)) where archived_at is null;

-- -----------------------------------------------------------------------------
-- Triggers, RLS and policies for every structure table
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array['locations', 'entities', 'departments', 'employee_grades', 'compensation_elements']
  loop
    execute format('create index %1$s_org_idx on public.%1$I (organization_id)', t);
    execute format('create trigger %1$s_updated_at before update on public.%1$I for each row execute function public.set_updated_at()', t);
    execute format('create trigger %1$s_audit after insert or update or delete on public.%1$I for each row execute function public.audit_row_change()', t);
    execute format('alter table public.%I enable row level security', t);

    execute format($p$
      create policy %1$s_insert on public.%1$I for insert to authenticated
      with check (public.has_org_role(organization_id, array['owner','hr_admin']::public.app_role[]))
    $p$, t);
    execute format($p$
      create policy %1$s_update on public.%1$I for update to authenticated
      using (public.has_org_role(organization_id, array['owner','hr_admin']::public.app_role[]))
      with check (public.has_org_role(organization_id, array['owner','hr_admin']::public.app_role[]))
    $p$, t);
    execute format($p$
      create policy %1$s_delete on public.%1$I for delete to authenticated
      using (public.has_org_role(organization_id, array['owner','hr_admin']::public.app_role[]))
    $p$, t);
  end loop;

  foreach t in array array['locations', 'entities', 'departments', 'employee_grades']
  loop
    execute format($p$
      create policy %1$s_select on public.%1$I for select to authenticated
      using (public.is_org_member(organization_id))
    $p$, t);
  end loop;
end;
$$;

create policy compensation_elements_select on public.compensation_elements
  for select to authenticated
  using (public.has_org_role(organization_id, array['owner','hr_admin','finance_viewer']::public.app_role[]));
