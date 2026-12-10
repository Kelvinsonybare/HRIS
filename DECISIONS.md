# Decisions log

Open questions and confirmed decisions. Nothing marked **Open** should be
invented in code — build it configurable or wait for an answer.
Status: **Open** · **Provisional** (working assumption, needs approval) · **Confirmed**.

## Design & brand

| ID | Question | Status | Current handling |
|----|----------|--------|------------------|
| D-01 | Design tokens from Figma `DVvMu6iSh2Dze2kB7NNzYm`. | **Derived from Figma — needs approval** | The file defines no colour variables. Colours were sampled from Figma's own render of frame `1500:7002` on 2026-12-10: navy `#162838` (primary), blue `#4a9dff` (chips/focus), `#f8f8f8` (upload area), white page, greys `#6b6b6b` / `#757474` / `#e3e3e3` / `#babfc4`, 4px corners. Each token in `src/app/globals.css` is tagged [figma], [a11y], [derived] or [prov]. Status colours (success/warning/danger) are not in the design and remain provisional. Exact hex values should be confirmed in Figma Dev Mode. |
| D-02 | Logo and static brand assets. | **Open** | Placeholder "HR / HRIS" wordmark in `src/components/shell/brand-mark.tsx`. Need the exact asset exported from Figma into `public/brand/`. |
| D-03 | Product name, tagline and landing page copy. | **Provisional — needs approval** | Landing page built at `/` with working defaults: name "HRIS", tagline "HR that works for your people.", main button "Get started" (self-serve sign-up), secondary "Sign in", no pricing, no contact details. Feature cards carry honest status labels (In development / Coming next) — update `WORKFLOWS` in `src/app/page.tsx` as features ship. No testimonials, logos, user counts or certifications. |
| D-04 | Does Figma contain a landing page frame and the Sign In / Dashboard frames? | **Open** | Will be checked once Figma access is available. If no landing frame exists, one will be designed from the tokens and flagged provisional. |
| D-05 | Full field list of the Organization Information frame (`1500:7002`). | **Confirmed from Figma** | Frame shows: Company Type, Company Start Date, Number of Branches, Primary + Secondary Phone, Company Email, Country (select), State, City, Company Vision and Company Mission (separate), Company Website, HQ Address, Branch Addresses (multiple, shown as chips), Upload Company Logo, Submit. Schema already covers all of these; branch addresses map to `locations`. |

| D-17 | The Figma file also has pages for Recruiting, Loan, KPO, Employee Engagement Survey, SREP, Bank Accounts and Roles & permissions. | **Open** | Recruiting and payroll-like features are outside the MVP (brief §2). Confirm which of these pages, if any, belong in the MVP. "Roles and permission" will be used as the reference for D-07. |
| D-18 | Figma visual style. | **Applied** | Navy filled buttons with uppercase labels, outlined fields with the label on the top border, stepper with title + description under each marker, removable blue chips. Implemented in `src/components/ui/*`; preview at `/design-system`. |

| D-19 | Typeface. | **Open** | The render looks like Roboto (Material-style); the app now uses Roboto. Confirm the family and text styles (sizes/weights) in Figma. |
| D-20 | Accessibility adjustments to Figma colours (WCAG 2.2 AA, brief §17). | **Provisional — designer to approve** | White text on chip `#4a9dff` is 2.8:1 → chips use `#1f6fd1` (4.9:1). Input borders `#b8b8b8` are 2:1 (need 3:1) → `#8a8f94`. Focus ring `#4a9dff` is 2.8:1 → `#1f6fd1`. Field labels `#9a9a9a`-ish and upcoming step titles `#b8b8b8` fail 4.5:1 → `#757474`. Upcoming step marker `#babfc4` kept as in Figma (the step text and screen-reader text carry the meaning). |
| D-21 | Figma MCP usage limit. | **Open** | The Figma Starter plan allows very few AI tool calls per month; the limit was reached on 2026-12-10. Further screen-by-screen inspection needs either a paid Figma plan or exported frames/specs from the designer. |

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
| D-12 | Transactional email provider for invitations / resets / notifications. | **Open** | Supabase's built-in email is for testing only: it sends **only to members of the Supabase project team** and a few emails per hour. Before real users sign up, set up custom SMTP (e.g. Resend, Postmark, Amazon SES) under Authentication → Emails → SMTP. |
| D-13 | Supabase projects for dev / staging / production, and Vercel project. | **In progress** | Dev project created (ref `rbvgnyapbytnqcgdeczg`); app connects with the publishable key from `.env.local`. Migrations 0001–0002 applied via SQL Editor on 2026-12-10 and verified (all tables present, anonymous access denied). Confirm email is on. Vercel production deployed at https://hris-seven-navy.vercel.app (auto-deploys from `main`), verified 2026-12-10. Staging and a production Supabase project still to create. |
| D-14 | Data residency / hosting region (Nigerian data protection — brief §16). | **Open** | Needs legal input before production. |
| D-15 | Supabase local config format: the CLI offers a newer "experimental stack" (`config.jsonc`). | **Confirmed** | Using the default `supabase init` output; not switched. |
| D-16 | Email verification required before sign-in. | **Confirmed** (brief §2) | `enable_confirmations: true` in `supabase/config.jsonc`; must also be enabled in each hosted project. |

| D-22 | Password policy. | **Provisional** | Minimum 10 characters, maximum 72, no forced symbols/numbers (length over complexity, NIST SP 800-63B); show/hide toggle instead of a confirm field on sign-up. Enforced in the app; set the same minimum in Supabase → Authentication → Providers → Email. |
| D-23 | Email link format. | **Provisional** | `/auth/confirm` accepts both Supabase's default PKCE `code` links and `token_hash` links. Default links only work in the browser where sign-up started; switching the email templates to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=…` makes them work on any device. |
| D-24 | Sign-in screen design. | **Provisional** | The Figma Sign In frame could not be inspected (D-21). Built with the setup-screen tokens: navy side panel with a plain-language product statement (no claims or metrics), form on the right; single column on mobile. Compare with the Figma frame when available. |

| D-25 | Privacy notice and terms of use. | **Open — launch blocker** | `/privacy` and `/terms` exist as clearly marked drafts telling visitors to use test data only. Real text needs legal review (D-14, B-07) before real employee data is entered. |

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
