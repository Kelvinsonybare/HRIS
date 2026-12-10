-- Organization setup: standards columns, profile validation and the
-- save_setup_locations function. Uses the fixtures created by 10_*.sql.
\set QUIET on

create temp table _o (k text primary key, v uuid);
insert into _o select 'orgA', id from public.organizations where slug = 'acme-demo';
insert into _o select 'orgB', id from public.organizations where slug = 'beta-demo';
grant all on _o to authenticated;

set role authenticated;

-- Owner A saves step 1 standards -----------------------------------------------
select tests.login('a0000000-0000-0000-0000-00000000000a');

select tests.assert(
  tests.affected($$
    update public.organizations
       set currency_code = 'NGN', time_zone = 'Africa/Lagos', date_format = 'DD/MM/YYYY',
           week_starts_on = 1, working_days = '{1,2,3,4,5}', setup_step = 2
     where id = (select v from _o where k = 'orgA')
  $$) = 1,
  'owner saves account standards'
);

select tests.expect_error(
  $$update public.organizations set currency_code = 'naira' where id = (select v from _o where k = 'orgA')$$,
  'currency must be a 3-letter code'
);
select tests.expect_error(
  $$update public.organizations set working_days = '{1,9}' where id = (select v from _o where k = 'orgA')$$,
  'working days must be 0-6'
);
select tests.expect_error(
  $$update public.organizations set working_days = '{}' where id = (select v from _o where k = 'orgA')$$,
  'at least one working day'
);
select tests.expect_error(
  $$update public.organizations set date_format = 'D.M.Y' where id = (select v from _o where k = 'orgA')$$,
  'date format must be one of the supported formats'
);
select tests.expect_error(
  $$update public.organizations set company_email = 'not-an-email' where id = (select v from _o where k = 'orgA')$$,
  'company email format is checked'
);
select tests.expect_error(
  $$update public.organizations set company_website = 'javascript:alert(1)' where id = (select v from _o where k = 'orgA')$$,
  'website must be http(s)'
);

-- Step 2: profile + locations ------------------------------------------------
update public.organizations
   set company_email = 'hr@acme.example', company_website = 'https://acme.example',
       country = 'Nigeria', state = 'Lagos', city = 'Ikeja', headquarters_address = '1 Allen Avenue'
 where id = (select v from _o where k = 'orgA');

select public.save_setup_locations(
  (select v from _o where k = 'orgA'),
  '1 Allen Avenue',
  array['12 Marina Road', '  ', '12 marina road', '4 Ring Road, Ibadan']
);

select tests.assert(
  (select count(*) from public.locations
    where organization_id = (select v from _o where k = 'orgA') and archived_at is null) = 3,
  'headquarters plus two de-duplicated branches saved'
);
select tests.assert(
  (select city from public.locations
    where organization_id = (select v from _o where k = 'orgA') and is_headquarters and archived_at is null) = 'Ikeja',
  'headquarters copies city from the profile'
);

-- Saving again with one branch removed archives it and keeps the other.
select public.save_setup_locations(
  (select v from _o where k = 'orgA'),
  '1 Allen Avenue, Ikeja',
  array['12 Marina Road']
);
select tests.assert(
  (select count(*) from public.locations
    where organization_id = (select v from _o where k = 'orgA') and archived_at is null) = 2
  and (select count(*) from public.locations
    where organization_id = (select v from _o where k = 'orgA') and archived_at is not null) = 1,
  'removed branch is archived, not deleted'
);
select tests.assert(
  (select address from public.locations
    where organization_id = (select v from _o where k = 'orgA') and is_headquarters and archived_at is null)
    = '1 Allen Avenue, Ikeja',
  'headquarters address is updated in place'
);

-- Other people cannot use the function -------------------------------------
select tests.login('c0000000-0000-0000-0000-00000000000c'); -- employee of A
select tests.expect_error(
  $$select public.save_setup_locations((select v from _o where k = 'orgA'), 'x', '{}')$$,
  'employee cannot save locations'
);

select tests.login('b0000000-0000-0000-0000-00000000000b'); -- owner of B
select tests.expect_error(
  $$select public.save_setup_locations((select v from _o where k = 'orgA'), 'x', '{}')$$,
  'another organization''s owner cannot save locations'
);
select tests.assert(
  tests.affected($$update public.organizations set city = 'Hacked' where id = (select v from _o where k = 'orgA')$$) = 0,
  'another organization''s owner cannot edit the profile'
);

-- HR admin of A can run setup too.
select tests.login('d0000000-0000-0000-0000-00000000000d');
select public.save_setup_locations((select v from _o where k = 'orgA'), '1 Allen Avenue, Ikeja', array['12 Marina Road']);
select tests.assert(true, 'HR admin can save locations');

reset role;
set role anon;
select tests.expect_error(
  $$select public.save_setup_locations('00000000-0000-0000-0000-000000000000', 'x', '{}')$$,
  'anonymous visitors cannot call the function'
);
reset role;
