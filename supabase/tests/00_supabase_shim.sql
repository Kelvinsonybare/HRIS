-- Minimal stand-in for the Supabase platform objects that our migrations use,
-- so the RLS tests can run against plain PostgreSQL (CI or a local cluster)
-- without Docker. NOT a migration: never apply this to a real Supabase project.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;

create schema auth;
create table auth.users (id uuid primary key, email text unique);

create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'sub', '')::uuid
$$;

grant usage on schema public, auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;

-- Older Supabase projects grant table privileges broadly and rely on RLS; newer
-- ones can leave new tables unexposed. Grant `anon` broadly (so the tests prove
-- our revokes) but give `authenticated` nothing by default (so the tests prove
-- migration 0004's explicit grants are enough for the app to work).
alter default privileges in schema public grant all on tables to anon, service_role;
alter default privileges in schema public grant all on sequences to anon, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
