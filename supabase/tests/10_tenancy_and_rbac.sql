-- Tenant isolation and role checks for the foundation + organization structure.
-- Each assertion raises on failure; the runner stops at the first error.
\set QUIET on

create schema tests;
grant usage on schema tests to authenticated, anon;

create function tests.assert(ok boolean, label text) returns void language plpgsql as $$
begin
  if ok is distinct from true then raise exception 'FAILED: %', label; end if;
  raise notice 'ok - %', label;
end $$;

-- Runs sql and requires it to fail (RLS violation, permission or rule error).
create function tests.expect_error(sql text, label text) returns void language plpgsql as $$
begin
  execute sql;
  raise exception 'FAILED (no error raised): %', label;
exception
  when others then
    if sqlerrm like 'FAILED (no error raised)%' then raise; end if;
    raise notice 'ok - % (%)', label, sqlerrm;
end $$;

-- Runs sql and returns affected row count (for silently-filtered UPDATE/DELETE).
create function tests.affected(sql text) returns bigint language plpgsql as $$
declare n bigint;
begin
  execute sql;
  get diagnostics n = row_count;
  return n;
end $$;

create function tests.login(uid uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid)::text, false);
$$;

grant execute on all functions in schema tests to authenticated, anon;

-- Fixture users ---------------------------------------------------------------
insert into auth.users (id, email) values
  ('a0000000-0000-0000-0000-00000000000a', 'owner-a@example.test'),
  ('b0000000-0000-0000-0000-00000000000b', 'owner-b@example.test'),
  ('c0000000-0000-0000-0000-00000000000c', 'employee-a@example.test'),
  ('d0000000-0000-0000-0000-00000000000d', 'hradmin-a@example.test'),
  ('f0000000-0000-0000-0000-00000000000f', 'finance-a@example.test');

-- Organizations are created through the RPC, as the app will do --------------
set role authenticated;
select tests.login('a0000000-0000-0000-0000-00000000000a');
create temp table if not exists _ids (k text primary key, v uuid);
reset role;
grant all on _ids to authenticated;
set role authenticated;

insert into _ids values ('orgA', public.create_organization('Acme Demo Ltd', 'acme-demo'));
select tests.login('b0000000-0000-0000-0000-00000000000b');
insert into _ids values ('orgB', public.create_organization('Beta Demo Ltd', 'beta-demo'));

select tests.assert(
  (select count(*) from public.organizations) = 1,
  'owner B sees only their own organization');

select tests.login('a0000000-0000-0000-0000-00000000000a');
select tests.assert(
  (select role from public.organization_members
    where organization_id = (select v from _ids where k = 'orgA')) = 'owner',
  'creator becomes owner');

-- Owner adds members (as the server will after invitation acceptance) -------
insert into public.organization_members (organization_id, user_id, role)
select v, 'c0000000-0000-0000-0000-00000000000c', 'employee' from _ids where k = 'orgA';
insert into public.organization_members (organization_id, user_id, role)
select v, 'd0000000-0000-0000-0000-00000000000d', 'hr_admin' from _ids where k = 'orgA';
insert into public.organization_members (organization_id, user_id, role)
select v, 'f0000000-0000-0000-0000-00000000000f', 'finance_viewer' from _ids where k = 'orgA';

-- Cross-tenant writes are blocked -------------------------------------------
select tests.expect_error(format(
  $$insert into public.organization_members (organization_id, user_id, role)
    values (%L, 'a0000000-0000-0000-0000-00000000000a', 'owner')$$,
  (select v from _ids where k = 'orgB')),
  'owner A cannot add themselves to org B');

select tests.assert(
  tests.affected(format($$update public.organizations set name = 'Hacked' where id = %L$$,
    (select v from _ids where k = 'orgB'))) = 0,
  'owner A cannot rename org B');

-- Structure: HR admin writes, employee reads only ---------------------------
select tests.login('d0000000-0000-0000-0000-00000000000d');
insert into public.locations (organization_id, name, is_headquarters, city)
select v, 'Head Office', true, 'Lagos' from _ids where k = 'orgA';
insert into public.employee_grades (organization_id, name, level)
select v, 'Grade 1', 1 from _ids where k = 'orgA';
insert into public.compensation_elements (organization_id, name, element_type, calculation_basis)
select v, 'Basic Salary', 'earning', 'fixed_amount' from _ids where k = 'orgA';
select tests.assert(true, 'HR admin can create locations, grades and compensation elements');

select tests.expect_error(format(
  $$insert into public.locations (organization_id, name, is_headquarters)
    values (%L, 'Second HQ', true)$$, (select v from _ids where k = 'orgA')),
  'only one active headquarters per organization');

select tests.expect_error(format(
  $$insert into public.employee_grades (organization_id, name) values (%L, 'grade 1')$$,
  (select v from _ids where k = 'orgA')),
  'grade names are unique per organization (case-insensitive)');

select tests.expect_error(format(
  $$insert into public.employee_grades (organization_id, name) values (%L, 'Sneaky')$$,
  (select v from _ids where k = 'orgB')),
  'HR admin of A cannot write grades into org B');

select tests.login('c0000000-0000-0000-0000-00000000000c');
select tests.assert((select count(*) from public.locations) = 1, 'employee can read locations');
select tests.assert((select count(*) from public.employee_grades) = 1, 'employee can read grades');
select tests.assert((select count(*) from public.compensation_elements) = 0,
  'employee cannot read compensation elements');
select tests.assert((select count(*) from public.organization_members) = 1,
  'employee sees only their own membership');
select tests.assert((select count(*) from public.audit_events) = 0, 'employee cannot read audit log');
select tests.expect_error(format(
  $$insert into public.employee_grades (organization_id, name) values (%L, 'Self-promoted')$$,
  (select v from _ids where k = 'orgA')),
  'employee cannot create grades');
select tests.assert(
  tests.affected($$update public.organization_members set role = 'owner'
                   where user_id = 'c0000000-0000-0000-0000-00000000000c'$$) = 0,
  'employee cannot escalate their own role');

select tests.login('f0000000-0000-0000-0000-00000000000f');
select tests.assert((select count(*) from public.compensation_elements) = 1,
  'finance viewer can read compensation elements');

-- Owner B sees none of org A's structure or audit ---------------------------
select tests.login('b0000000-0000-0000-0000-00000000000b');
select tests.assert((select count(*) from public.locations) = 0, 'org B cannot see org A locations');
select tests.assert(
  (select count(*) from public.audit_events
    where organization_id = (select v from _ids where k = 'orgA')) = 0,
  'org B cannot see org A audit events');

-- Audit trail and owner safeguards ------------------------------------------
select tests.login('a0000000-0000-0000-0000-00000000000a');
select tests.assert(
  (select count(*) from public.audit_events where entity_type = 'employee_grades' and action = 'insert'
     and actor_id = 'd0000000-0000-0000-0000-00000000000d') = 1,
  'grade creation is audited with the actor');
select tests.expect_error(
  $$insert into public.audit_events (organization_id, action, entity_type)
    select organization_id, 'forged', 'x' from public.organization_members limit 1$$,
  'clients cannot write audit events');
select tests.expect_error(
  $$update public.organization_members set role = 'hr_admin'
    where user_id = 'a0000000-0000-0000-0000-00000000000a'$$,
  'the last owner cannot be demoted');

-- Anonymous access ------------------------------------------------------------
reset role;
set role anon;
select tests.expect_error('select * from public.organizations', 'anon cannot read organizations');
select tests.expect_error($$select public.create_organization('x', 'xx')$$,
  'anon cannot create organizations');
reset role;
