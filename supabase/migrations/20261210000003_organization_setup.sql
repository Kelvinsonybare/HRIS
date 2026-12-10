-- =============================================================================
-- Organization setup (brief §5, Figma setup flow):
--   Step 1 "Account Settings" – standards used across the organization
--   Step 2 "Organization Information" – profile, headquarters and branches
--   Step 3 "Entities & Departments" – uses the structure tables from 0002
--
-- The standards below are sensible configuration defaults, not business rules.
-- Their exact list awaits the full Figma frame (DECISIONS.md D-27).
-- =============================================================================

alter table public.organizations
  add column currency_code  text check (currency_code is null or currency_code ~ '^[A-Z]{3}$'),
  add column time_zone      text check (time_zone is null or char_length(time_zone) between 1 and 64),
  add column date_format    text check (date_format is null or date_format in ('DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD')),
  -- 0 = Sunday … 6 = Saturday (same numbering as JavaScript and Postgres "dow")
  add column week_starts_on smallint check (week_starts_on is null or week_starts_on between 0 and 6),
  add column working_days   smallint[] check (
    working_days is null
    or (working_days <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[] and cardinality(working_days) between 1 and 7)
  ),
  add constraint organizations_company_email_format
    check (company_email is null or company_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  add constraint organizations_website_format
    check (company_website is null or company_website ~* '^https?://[^\s/$.?#].[^\s]*$'),
  add constraint organizations_text_lengths check (
    coalesce(char_length(company_type), 0) <= 100
    and coalesce(char_length(primary_phone), 0) <= 40
    and coalesce(char_length(secondary_phone), 0) <= 40
    and coalesce(char_length(country), 0) <= 100
    and coalesce(char_length(state), 0) <= 100
    and coalesce(char_length(city), 0) <= 100
    and coalesce(char_length(headquarters_address), 0) <= 500
    and coalesce(char_length(vision), 0) <= 2000
    and coalesce(char_length(mission), 0) <= 2000
  );

-- -----------------------------------------------------------------------------
-- Headquarters and branch locations, saved together with step 2.
--
-- SECURITY INVOKER: runs with the caller's rights, so the normal RLS policies
-- decide (only owners and HR admins may write locations). One call is one
-- transaction, so headquarters and branches never end up half-saved.
--
-- Branches are matched case-insensitively on their address. Branches that are
-- no longer listed are archived, never deleted, so history stays intact.
-- -----------------------------------------------------------------------------
create or replace function public.save_setup_locations(
  org uuid,
  hq_address text,
  branch_addresses text[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  o        public.organizations%rowtype;
  hq       text := nullif(trim(hq_address), '');
  branches text[];
  addr     text;
begin
  if not public.has_org_role(org, array['owner', 'hr_admin']::public.app_role[]) then
    raise exception 'Only owners and HR admins can change locations' using errcode = '42501';
  end if;

  select * into o from public.organizations where id = org;

  -- Clean the list: trim, drop blanks and case-insensitive duplicates.
  select coalesce(array_agg(a order by first_pos), '{}')
    into branches
    from (
      select min(trim(b)) as a, min(pos) as first_pos
      from unnest(coalesce(branch_addresses, '{}')) with ordinality as t(b, pos)
      where nullif(trim(b), '') is not null
      group by lower(trim(b))
    ) d;

  if cardinality(branches) > 200 then
    raise exception 'Too many branch addresses (maximum 200)' using errcode = '22023';
  end if;

  -- Headquarters: one active row, kept in step with the organization profile.
  if hq is null then
    update public.locations
       set archived_at = now()
     where organization_id = org and is_headquarters and archived_at is null;
  elsif exists (
    select 1 from public.locations
     where organization_id = org and is_headquarters and archived_at is null
  ) then
    update public.locations
       set address = hq, city = o.city, state = o.state, country = o.country
     where organization_id = org and is_headquarters and archived_at is null;
  else
    insert into public.locations (organization_id, name, is_headquarters, address, city, state, country)
    values (org, 'Headquarters', true, hq, o.city, o.state, o.country);
  end if;

  -- Branches that were removed from the list are archived.
  update public.locations l
     set archived_at = now()
   where l.organization_id = org
     and not l.is_headquarters
     and l.archived_at is null
     and lower(coalesce(l.address, l.name)) <> all (select lower(x) from unnest(branches) x);

  -- New branches are added; the address doubles as the name until renamed.
  foreach addr in array branches loop
    if not exists (
      select 1 from public.locations l
       where l.organization_id = org
         and not l.is_headquarters
         and l.archived_at is null
         and lower(coalesce(l.address, l.name)) = lower(addr)
    ) then
      insert into public.locations (organization_id, name, address)
      values (org, left(addr, 200), addr);
    end if;
  end loop;
end;
$$;

revoke all on function public.save_setup_locations(uuid, text, text[]) from public, anon;
grant execute on function public.save_setup_locations(uuid, text, text[]) to authenticated;
