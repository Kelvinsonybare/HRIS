# Implementation plan

Living checklist for the build brief (`docs/BUILD_BRIEF.md`). Each phase ends
with a report: files changed, functionality, tests run, blockers, decisions.

## Stack (confirmed — no existing repository, so the brief's recommendation is used)

- Next.js 16 (App Router, Cache Components, `proxy.ts`) + TypeScript + Tailwind CSS v4
- Supabase: Postgres, Auth, private Storage; SQL migrations in `supabase/migrations`
- Zod for validation (shared client/server), Vitest for unit tests, plain-Postgres harness for RLS tests
- Vercel for hosting (pending D-13)

## Architecture rules

1. **Security lives in the database and server.** Every table has RLS; the UI
   permission map (`src/lib/auth/roles.ts`) only decides what to show.
2. **Tenant scoping:** every tenant row has `organization_id`; cross-table
   references use composite foreign keys `(organization_id, id)` so a row can
   never point at another tenant's data.
3. **No hard deletes for HR records:** `archived_at` + audit trail. History
   tables (compensation, grade, employment status) are append-only with effective dates.
4. **Audit:** `audit_row_change()` trigger on every tenant table; exports and
   approvals will write explicit audit events.
5. **Data Access Layer:** server code reads the session through
   `src/lib/auth/session.ts`; client components never receive more than they need.
6. **Service-role key** is server-only and used only where RLS cannot express
   the operation (e.g. accepting an invitation). Never in client code.

## Route map

| Route                                                                                                                | Who                                  | Phase               | Status                    |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------------------- | ------------------------- |
| `/` landing                                                                                                          | public (signed-in → dashboard)       | 2                   | done (copy provisional)   |
| `/privacy`, `/terms`                                                                                                 | public                               | 2                   | drafts pending legal text |
| `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password`, `/auth/confirm`                                       | public                               | 1b                  | done                      |
| `/create-organization`                                                                                               | signed in, no org                    | 2                   | placeholder               |
| `/setup` (Account settings → Organization information → Entities & departments)                                      | owner, HR admin                      | 2                   | —                         |
| `/dashboard`                                                                                                         | all members                          | 1 shell / 4 widgets | shell + empty state       |
| `/organization/settings`, `/profile`, `/locations`, `/entities`, `/departments`, `/grades`, `/compensation-elements` | owner, HR admin (read: members)      | 2                   | —                         |
| `/employees`, `/employees/new`, `/employees/[id]/*`                                                                  | HR; managers (team); employee (self) | 3                   | —                         |
| `/onboarding/[token]`                                                                                                | invited employee                     | 3                   | —                         |
| `/leave`, `/leave/requests`, `/leave/approvals`                                                                      | employees, managers, HR              | 4                   | —                         |
| `/training`, `/career/grade-promotion`                                                                               | HR                                   | 4                   | —                         |
| `/admin/users`, `/admin/roles`, `/admin/audit-log`                                                                   | owner (audit: + HR admin)            | 2–4                 | —                         |
| `/design-system`, `/design-system/shell`                                                                             | internal review (noindex)            | 1                   | done                      |

## Schema plan

| Table                                                                                                      | Migration                      | Status       |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------ | ------------ |
| organizations, organization_members, organization_invitations, audit_events                                | `…0001_tenancy_rbac_audit`     | done, tested |
| locations, entities, departments, employee_grades, compensation_elements                                   | `…0002_organization_structure` | done, tested |
| employees, employee_contacts (next of kin / emergency / dependants), education_records, employment_history | Phase 3                        | —            |
| onboarding_invitations, onboarding_submissions                                                             | Phase 3                        | —            |
| employee_documents (+ private storage bucket + policies), policies, policy_acknowledgements                | Phase 3                        | —            |
| employee_compensation (effective-dated, append-only)                                                       | Phase 4                        | —            |
| leave_types, leave_ledger, leave_requests, leave_decisions                                                 | Phase 4 (after B-01)           | —            |
| training_categories, training_records, training_participants                                               | Phase 4                        | —            |
| promotion_records                                                                                          | Phase 4                        | —            |

## Checklist

### Phase 0 — Inspect and plan

- [x] Inspect workspace (empty — new project) and tooling
- [ ] Inspect Figma frames, extract tokens/assets — **blocked: no Figma access (D-01)**
- [x] `DECISIONS.md`, route map, schema plan, this checklist

### Phase 1 — Foundation

- [x] Next.js + TypeScript + Tailwind + ESLint + Prettier
- [x] Supabase config, migrations for tenancy/RBAC/audit and org structure
- [x] RLS test harness (`pnpm test:db`, 23 checks) and unit tests (`pnpm test`)
- [x] Supabase SSR clients, session-refresh proxy, Data Access Layer
- [x] Provisional design tokens + core components (button, field, input, select, textarea, checkbox, card, badge, stepper, empty state, page header)
- [x] App shell (sidebar, header, mobile drawer, skip link, breadcrumbs), role-filtered navigation
- [x] Error and 404 pages
- [ ] Remaining components: table with pagination, tabs, modal, toast, date field, file uploader (built as first needed in Phase 2–3)
- [x] **1b:** sign-up, sign-in, email confirmation (`/auth/confirm`), forgot/reset password, sign-out — wired to Supabase Auth; browser-tested against the dev project with non-existent accounts
- [ ] 1b follow-up: full sign-up → confirm → sign-in walkthrough with a real inbox (needs project-team email or custom SMTP, D-12)
- [x] Supabase dev project created, migrations applied and verified, email confirmation on
- [x] Vercel deployment from `main` with Supabase env vars — https://hris-seven-navy.vercel.app
- [ ] Supabase staging project + Vercel staging environment (D-13)
- [ ] CI: lint, typecheck, unit + DB tests on every push

### Phase 2 — Organization configuration

- [x] Creative landing page (brief §12A) — built with provisional copy (D-03); draft `/privacy` and `/terms` (D-25)
- [x] Create organization → setup stepper with save-and-resume (Account Settings, Organization Information, Entities & Departments; provisional details in D-27; logo upload still to do)
- [ ] Locations, entities, departments, grades, compensation elements CRUD
- [ ] Members & invitations

### Phases 3–5

See brief §18.
