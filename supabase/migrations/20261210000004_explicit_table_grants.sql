-- =============================================================================
-- Explicit table privileges for signed-in users.
--
-- Migrations 0001-0003 relied on Supabase's default grants to `authenticated`.
-- Projects created with "automatically expose new tables" turned off don't get
-- those, so every signed-in query failed with "permission denied" before RLS
-- was even consulted. Grant exactly what the app uses; RLS policies still
-- decide which rows each person can see or change. Safe to run more than once.
-- =============================================================================

grant usage on schema public to authenticated;

grant select, insert, update, delete on
  public.organization_members,
  public.organization_invitations,
  public.locations,
  public.entities,
  public.departments,
  public.employee_grades,
  public.compensation_elements
to authenticated;

-- Organizations are created only through create_organization() and never deleted by clients.
grant select, update on public.organizations to authenticated;
revoke insert, delete, truncate on public.organizations from authenticated;

-- The audit log is read-only for clients; triggers write it.
grant select on public.audit_events to authenticated;
revoke insert, update, delete, truncate on public.audit_events from authenticated;

grant usage, select on all sequences in schema public to authenticated;

-- Still no anonymous access to any table.
revoke all on all tables in schema public from anon;
