# Decisions log

Open questions and confirmed decisions. Nothing marked **Open** should be
invented in code — build it configurable or wait for an answer.
Status: **Open** · **Provisional** (working assumption, needs approval) · **Confirmed**.

## Design & brand

| ID | Question | Status | Current handling |
|----|----------|--------|------------------|
| D-01 | Design tokens (colours, typography, spacing, radii, shadows) from Figma `DVvMu6iSh2Dze2kB7NNzYm`. | **Provisional** | Figma was not accessible from the build environment (no Figma connection). `src/app/globals.css` holds a clearly labelled placeholder token layer (blue brand, warm accent, Plus Jakarta Sans). Swap values once Figma styles are extracted. **Not the approved brand.** |
| D-02 | Logo and static brand assets. | **Open** | Placeholder "HR / HRIS" wordmark in `src/components/shell/brand-mark.tsx`. Need the exact asset exported from Figma into `public/brand/`. |
| D-03 | Product name, tagline and landing page copy. | **Open** | Landing page at `/` is a placeholder. Need: product name, tagline, primary CTA (self-serve sign-up vs request a demo), whether pricing is shown, contact details. |
| D-04 | Does Figma contain a landing page frame and the Sign In / Dashboard frames? | **Open** | Will be checked once Figma access is available. If no landing frame exists, one will be designed from the tokens and flagged provisional. |
| D-05 | Full field list of the Organization Information frame (`1500:7002`). | **Confirmed from Figma** | Frame shows: Company Type, Company Start Date, Number of Branches, Primary + Secondary Phone, Company Email, Country (select), State, City, Company Vision and Company Mission (separate), Company Website, HQ Address, Branch Addresses (multiple, shown as chips), Upload Company Logo, Submit. Schema already covers all of these; branch addresses map to `locations`. |

| D-17 | The Figma file also has pages for Recruiting, Loan, KPO, Employee Engagement Survey, SREP, Bank Accounts and Roles & permissions. | **Open** | Recruiting and payroll-like features are outside the MVP (brief §2). Confirm which of these pages, if any, belong in the MVP. "Roles and permission" will be used as the reference for D-07. |
| D-18 | Figma visual style seen so far: dark navy primary buttons and stepper, blue chips, outlined fields with floating labels, Roboto-style type. | **Provisional** | Exact values to be pulled from Figma variables/styles next and replace `globals.css` tokens. |

## Access & roles

| ID | Question | Status | Current handling |
|----|----------|--------|------------------|
| D-06 | Can a user belong to more than one organization? | **Provisional** | Schema supports it (`organization_members`); UI picks an active org via cookie. Confirm whether multi-org is wanted. |
| D-07 | What exactly may an HR Officer do ("according to assigned permissions")? Configurable per officer, or a fixed role? | **Open** | Provisional fixed default in `src/lib/auth/roles.ts`: employees/onboarding/leave/training/documents, **no** compensation, settings or audit. DB policies so far only grant structure writes to owner + HR admin. |
| D-08 | Can HR Admins invite other HR Admins, or only owners? | **Provisional** | Only owners can invite owner / HR admin / finance roles; HR admins can invite HR officer, line manager and employee. |
| D-09 | Is the Finance / Compensation Viewer role needed in the MVP? | **Open** | Role exists; can read compensation elements. |
| D-10 | Who approves leave when an employee has no manager, or the manager is absent? | **Open** | Not built yet (Phase 4). |

## Platform & operations

| ID | Question | Status | Current handling |
|----|----------|--------|------------------|
| D-11 | Error monitoring and uptime provider (e.g. Sentry, Better Stack). | **Open** | `src/app/error.tsx` logs to console; hook point marked. |
| D-12 | Transactional email provider for invitations / resets / notifications. | **Open** | Supabase Auth's built-in mail is fine for development only. |
| D-13 | Supabase projects for dev / staging / production, and Vercel project. | **In progress** | Dev project created (ref `rbvgnyapbytnqcgdeczg`); app connects with the publishable key from `.env.local`. Migrations 0001–0002 applied via SQL Editor on 2026-12-10 and verified (all tables present, anonymous access denied). Confirm email is on. Staging, production and Vercel still to create. |
| D-14 | Data residency / hosting region (Nigerian data protection — brief §16). | **Open** | Needs legal input before production. |
| D-15 | Supabase local config format: the CLI offers a newer "experimental stack" (`config.jsonc`). | **Confirmed** | Using the default `supabase init` output; not switched. |
| D-16 | Email verification required before sign-in. | **Confirmed** (brief §2) | `enable_confirmations: true` in `supabase/config.jsonc`; must also be enabled in each hosted project. |

## Business rules (do not invent — brief §8, §9)

| ID | Question | Status |
|----|----------|--------|
| B-01 | Leave: accrual vs annual allocation, carryover limits, public holidays calendar, half-days, negative balances, weekends counted? | **Open** |
| B-02 | Compensation elements: what does a percentage element apply to (basic salary? gross?) and can percentages chain? | **Open** — schema allows `percentage_of_element_id`; no calculation is performed (MVP stores, never calculates payroll). |
| B-03 | Currencies: single organization currency or per-employee? | **Open** |
| B-04 | Employee number format: auto-generated or HR-entered? Prefix per entity? | **Open** — uniqueness per organization will be enforced either way. |
| B-05 | Which onboarding documents and policy acknowledgements are required, and do they differ by entity/grade? | **Open** |
| B-06 | Are bank details collected at onboarding? (brief §7 — only if required by approved process) | **Open** — not collected until confirmed. |
| B-07 | Retention period for archived employees and documents; data-subject request process. | **Open** — needs legal input. |
| B-08 | Invitation link lifetime (onboarding and member invitations). | **Open** — schema stores `expires_at`; default to be agreed (suggest 7 days). |
