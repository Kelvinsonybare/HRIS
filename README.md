# HRIS

A secure, responsive web application for organization setup and employee
lifecycle management: organization structure, employee records, onboarding,
leave, training, compensation records, documents and grade/promotion history.

**Live (development):** https://hris-seven-navy.vercel.app

**Status:** Phase 1 foundation. See `docs/IMPLEMENTATION_PLAN.md` for progress
and `DECISIONS.md` for open questions. The product brief is `docs/BUILD_BRIEF.md`.

> Design tokens and the logo are **provisional placeholders** until the Figma
> styles are extracted (DECISIONS.md D-01, D-02).

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Supabase (Postgres, Auth, Storage) · Zod · Vitest

## Getting started

Requirements: Node 20+, pnpm 10+. For database tests: PostgreSQL 15+ server binaries.

```bash
pnpm install
cp .env.example .env.local   # add your Supabase URL and publishable key
pnpm dev
```

Without Supabase credentials the public pages and `/design-system` work;
signed-in pages show an error until `.env.local` is filled in.

### Database

Migrations live in `supabase/migrations`. To apply them to a local Supabase stack
(requires Docker) or a hosted project:

```bash
pnpm exec supabase start          # local stack
pnpm exec supabase db reset       # apply migrations locally
pnpm exec supabase db push        # apply to the linked hosted project
```

Without the CLI, open each new file in `supabase/migrations` in date order and run it in the Supabase dashboard's **SQL Editor**. Run each file once.

In each hosted project, enable **Confirm email** under Authentication → Providers → Email.

## Deploying (Vercel)

1. Import this GitHub repository in Vercel (framework: Next.js, defaults are fine).
2. Add environment variables `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   (and later `NEXT_PUBLIC_SITE_URL` once a custom domain exists).
3. In Supabase → Authentication → URL Configuration, set **Site URL** to the deployed address and add
   `https://<your-app>.vercel.app/**` and `http://localhost:3000/**` to **Redirect URLs**, otherwise
   confirmation and reset emails will not return to the app.

Every push to `main` redeploys production; other branches get preview deployments.

## Scripts

| Command                                  | What it does                                                                                        |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `pnpm dev` / `pnpm build` / `pnpm start` | Run, build, serve                                                                                   |
| `pnpm lint` / `pnpm typecheck`           | ESLint / TypeScript                                                                                 |
| `pnpm test`                              | Unit tests (roles, navigation, route protection)                                                    |
| `pnpm test:db`                           | Applies all migrations to a throwaway PostgreSQL and runs the tenant-isolation / RBAC / audit tests |
| `pnpm check`                             | lint + typecheck + unit tests                                                                       |

## Project layout

```
src/
  app/                    routes (App Router)
    (app)/                signed-in area: shell layout, dashboard
    design-system/        internal component gallery + shell preview (noindex)
  components/ui/          design-system primitives
  components/shell/       app shell, navigation, brand mark
  lib/auth/               roles & permissions, session Data Access Layer, public paths
  lib/supabase/           browser / server / proxy clients
  proxy.ts                session refresh + optimistic redirect (not a security boundary)
supabase/
  migrations/             schema, RLS policies, audit triggers
  tests/                  RLS tests (+ shim of Supabase auth for plain Postgres)
docs/                     brief, implementation plan, case study
DECISIONS.md              open product/design questions
```

## Security model (summary)

- Every tenant table has `organization_id` and Row Level Security; access is by
  membership role, checked in Postgres (`is_org_member`, `has_org_role`).
- Anonymous users have no table access. Audit events are written only by triggers.
- The UI hides what a role cannot use, but never relies on that for security.
- Secrets stay in environment variables; the Supabase secret key is server-only.
