# HRIS Web Application --- Claude Code Build Brief

> **Purpose:** Use this document as the primary implementation brief for
> building the HRIS web application from the supplied Figma designs.
> Read it before making code changes and keep it updated as product
> decisions are confirmed.

## 0. Source of truth and design references

### Figma --- HRIS (Dev Mode)

[Open the HRIS Figma file in Dev
Mode](https://www.figma.com/design/DVvMu6iSh2Dze2kB7NNzYm/HRIS?node-id=1500-6435&m=dev&t=G0eGwXeZDFsQEpAO-1)

-   File key: `DVvMu6iSh2Dze2kB7NNzYm`
-   Starting node: `1500:6435` --- **Site Config. without Entity**
-   Organization Information frame: `1500:7002`
-   Related frames include Account Settings, Create Account, Entities &
    Departments, Add Departments, Employee Grades, Compensation
    Configuration, Employee Information, Employee Onboarding, Leave,
    Training, Grade and Promotion, Employee Documents, Sign In and
    Dashboard.

**Implementation rule:** Use Figma Dev Mode to inspect the intended
frame, dimensions, spacing, typography, colors, component properties and
assets. Match the design faithfully while adapting fixed desktop
artboards into responsive web layouts. Do not use screenshots as page
backgrounds or replace actual UI with a static image.

## 1. Product summary

Build a secure, responsive **web application** (browser-based, desktop
and mobile web) for a Human Resources Information System (HRIS) for
organizations to configure their HR structure, maintain employee
records, onboard employees, manage employee compensation data, leave,
training, documents and grade/promotion history.

The first release should be a usable production web app, not a static UI
prototype. It also includes a public, creative landing page that
introduces the product and leads visitors into sign-in or organization
creation (see section 12A). All visible controls must work, data must persist, and access
must be enforced server-side.

### Product vision

Give HR teams and employees one dependable workspace for core employee
information and everyday HR operations.

### Product goals

-   Configure organization details, entities, branches, departments,
    grades and compensation elements.
-   Maintain a searchable employee directory and complete employee
    profiles.
-   Support guided onboarding with save-and-resume, document upload and
    policy acknowledgements.
-   Support leave requests and approval workflows.
-   Store employee compensation and effective-dated history with
    restricted access.
-   Track training and grade/promotion history.
-   Deploy a secure MVP with production monitoring and a maintainable
    codebase.

## 2. MVP scope

### Build in MVP

1.  Authentication, email verification, password reset and invitations.
2.  Organization setup and account settings.
3.  Organization profile, locations/branches and entities.
4.  Departments and employee grades.
5.  Compensation element configuration and employee compensation
    records.
6.  Employee directory, profile, status and search/filter.
7.  Employee onboarding workflow.
8.  Employee documents and acknowledgement records.
9.  Leave types, leave balances, leave requests and approvals.
10. Training records and categories.
11. Grade/promotion history.
12. Dashboard with real data and useful empty states.
13. Role-based permissions, tenant isolation and audit events.
14. CSV export and, if feasible after core CRUD, employee CSV import
    with validation preview.
15. Public landing page designed with human-centred UI/UX (section 12A),
    plus privacy notice and terms pages.

### Not included unless explicitly approved

-   Payroll calculation, payslips, tax/pension calculations or bank
    payment execution.
-   Recruitment/ATS.
-   Biometric attendance, time clocks or shift scheduling.
-   Performance management and appraisal.
-   Native mobile apps.
-   AI-based employee ranking or employment decisions.

Do not silently expand the MVP into a full payroll or recruitment
product.

## 3. Users and permissions

Implement role-based access control (RBAC) and organization-level tenant
isolation.

  -----------------------------------------------------------------------
  Role                                Access
  ----------------------------------- -----------------------------------
  Organization Owner / Super Admin    Organization, members, settings and
                                      all tenant-level administration

  HR Admin                            Organization structure, employees,
                                      onboarding, leave, training,
                                      compensation and documents

  HR Officer                          Employee and operational HR records
                                      according to assigned permissions

  Line Manager                        Assigned team information and
                                      requests awaiting their approval

  Employee                            Own profile, onboarding, own
                                      documents and permitted
                                      self-service actions

  Finance / Compensation Viewer       Compensation data and authorized
  (optional)                          exports only
  -----------------------------------------------------------------------

Never rely on hiding buttons in the frontend for security. Verify every
protected operation on the server and in database policies.

## 4. Information architecture and routes

Use a clear app shell with navigation grouped by user task. Suggested
routes:

``` text
/                      public landing page (signed-in users go to /dashboard)
 /privacy
 /terms
 /sign-in
 /forgot-password
 /create-organization
 /setup
 /dashboard
 /organization/settings
 /organization/profile
 /organization/locations
 /organization/entities
 /organization/departments
 /organization/grades
 /organization/compensation-elements
 /employees
 /employees/new
 /employees/[employeeId]
 /employees/[employeeId]/personal
 /employees/[employeeId]/employment
 /employees/[employeeId]/compensation
 /employees/[employeeId]/leave
 /employees/[employeeId]/training
 /employees/[employeeId]/documents
 /onboarding/[token]
 /leave
 /leave/requests
 /leave/approvals
 /training
 /career/grade-promotion
 /admin/users
 /admin/roles
 /admin/audit-log
```

Adjust route names to match existing repository conventions. Keep
employee self-service routes and HR-admin routes permission-aware.

## 5. Organization setup --- Figma-backed

The setup flow is represented as:

1.  **Account Settings**
2.  **Organization Information**
3.  **Entities & Departments**

The Organization Information screen includes these visible fields: -
Company Type - Company Start Date - Number of Branches - Secondary Phone
Number - Company Email - State and City - Company Vision and Mission -
Headquarters Address - Company Website

Also inspect the Figma frame for any primary phone, country, logo or
address fields that appear in the full design.

### Requirements

-   Show step progress and allow navigation between completed steps.
-   Validate required fields and formats on client and server.
-   Save progress so an administrator can return without losing entered
    data.
-   Support branch/location records and associate them with the
    organization.
-   Display field-level errors and a clear success state.
-   Normalize labels and spelling in the product UI while preserving
    intended meaning.

## 6. Employee directory and profiles

HR users must be able to: - Create, view, edit and archive employee
records. - Search by name, employee number and email. - Filter by
entity, department, grade and employment status. - View an employee
profile with grouped personal, employment, compensation, leave,
training, career and document sections. - Assign an employee to an
entity, department, grade and manager. - Preserve employment status and
compensation history with effective dates. - Prevent duplicate employee
numbers within an organization.

Use pagination or server-side filtering for employee lists. Do not load
the entire employee dataset into the browser.

## 7. Employee onboarding

Onboarding should support HR-created invitations and employee-completed
forms.

### Expected information groups

-   Personal and contact details
-   Spouse/dependants, where applicable
-   Next of kin and emergency contact
-   Education/qualification history
-   Employment details: employee number, start date, entity, department,
    manager, grade and status
-   Required documents
-   Policy and handbook acknowledgements

### Workflow

1.  HR creates an employee draft and sends a secure invitation.
2.  Employee opens a time-limited invitation link.
3.  Employee completes the steps and can save/resume.
4.  Employee uploads required files and completes acknowledgements.
5.  HR reviews the submission and requests corrections if needed.
6.  HR confirms the record and marks onboarding complete.

Collect bank details or other highly sensitive information only if
required by the approved business process. Restrict it to authorized
roles.

## 8. Leave management

-   HR configures leave types and entitlement rules.
-   Employees can view their available balance and leave history.
-   Employees submit requests with type, dates, reason and optional
    supporting file.
-   The system validates date ranges and overlapping requests.
-   Assigned managers/approvers can approve, reject or request changes.
-   Approved leave updates a leave ledger according to configured rules.
-   Employees receive status notifications.
-   Every decision is timestamped and auditable.

**Do not invent leave policy rules.** Carryover, accrual, public
holidays, half-days and negative balances must be configurable or
confirmed with the product owner.

## 9. Compensation, training and career history

### Compensation

-   Configure compensation elements by name, type, calculation basis and
    status.
-   Support fixed amount and percentage-based components if the Figma
    design indicates them.
-   Store employee compensation with currency and effective dates.
-   Preserve previous compensation entries; do not overwrite history.
-   Restrict compensation visibility and exports.
-   This MVP stores compensation information; it does not execute
    payroll.

### Training

-   Store training category, title, dates, status and employee
    participants.
-   Show training history on employee profiles.

### Grade and promotion

-   Record previous grade, new grade, effective date and reason.
-   Preserve history and restrict access appropriately.

## 10. Documents and acknowledgements

-   Store employee files in private storage.
-   Validate file type and size.
-   Use time-limited signed URLs after authorization checks.
-   Record document type, uploader and upload time.
-   Capture acknowledgement text/version, signer and timestamp.
-   Do not expose employee documents through public URLs.

## 11. Dashboard

Build a useful dashboard based on persisted data, not hardcoded mock
metrics. Possible widgets: - Total employees and active employees -
Onboarding completion / incomplete onboarding - Pending leave
approvals - Leave summary for the viewer's team - Upcoming relevant
employee events, if supported by stored data

Respect role permissions and show empty states when there is no data.

## 12. Brand identity flow

**The Figma file is the visual source of truth. Do not invent a new
logo, palette or brand identity if existing assets or styles are
present.**

Follow this brand implementation flow:

1.  **Audit the Figma file:** inspect brand/logo assets, color styles,
    typography, spacing, iconography, illustrations and component
    styles.
2.  **Extract and document tokens:** create semantic tokens for brand
    colors, text, surfaces, borders, status colors, spacing, radii,
    shadows and typography.
3.  **Preserve the brand assets:** use the exact supplied logo and
    static assets in their intended positions. Store assets locally in
    the project; do not leave temporary Figma asset URLs in production
    code.
4.  **Create the design system:** implement reusable buttons, inputs,
    selects, date fields, checkboxes, tables, badges, tabs, cards,
    modals, toasts, steppers, file uploaders and navigation.
5.  **Build the app shell:** sidebar/navigation, header, page title,
    breadcrumbs, content area and responsive behavior.
6.  **Apply components to the setup and HR workflows:** use consistent
    form layouts, field labels, required indicators, helper text,
    validation and error states.
7.  **Verify against Figma:** compare the implementation with the actual
    frame at the intended viewport; check spacing, typography, color,
    component states and assets.

If the Figma file does not contain a defined brand identity or token
set, create a clearly documented provisional token layer and flag it for
approval. Do not claim it is the approved brand identity.

## 12A. Landing page --- creative and human-centred

The web app has a public landing page at `/`. It must feel creative and
memorable while staying calm, trustworthy and easy to read, because it
is selling a product that holds sensitive employee data.

### Content (in order)

1.  **Hero** --- clear one-line value statement, short supporting
    sentence, primary call to action (Create organization / Get started)
    and secondary action (Sign in). Show the real product UI, not a
    stock mock-up.
2.  **Who it is for** --- HR teams, managers and employees, each with
    what they can do in the product.
3.  **Core workflows** --- organization setup, employee records,
    onboarding, leave, training, compensation records, documents. Only
    describe features that actually exist in the build.
4.  **How it works** --- short step sequence (set up organization → add
    or invite employees → run everyday HR tasks).
5.  **Security and privacy** --- role-based access, private documents,
    audit trail. State facts about the implementation; do not claim
    certifications or compliance that have not been obtained.
6.  **Final call to action** and footer (privacy notice, terms,
    contact).

### Creative direction

-   Use the Figma brand tokens, typography and assets. If Figma has a
    landing page frame, follow it; if not, design one from the existing
    tokens and flag it in `DECISIONS.md` as provisional for approval.
-   Human feel: warm, plain-language copy written to people (not
    buzzwords), generous whitespace, friendly illustration or real
    product imagery, and clear visual hierarchy.
-   Tasteful motion only (subtle reveal or hover states); respect
    `prefers-reduced-motion`.
-   No fabricated customer logos, testimonials, user counts, ratings or
    impact metrics. Leave those sections out until real ones exist.

## 12B. Human-centred UI/UX principles (whole app)

Apply these to the landing page and every product screen:

-   **Design for the real task:** each screen answers "what does this
    person need to get done here?" Primary action obvious, secondary
    actions quiet.
-   **Plain language:** human labels and messages ("We couldn't save
    this --- check the highlighted fields") instead of system jargon or
    error codes.
-   **Reduce effort:** sensible defaults, step-based long forms,
    save-and-resume, inline validation, no re-typing known data.
-   **Forgiveness:** confirm destructive actions, allow undo or archive
    instead of hard delete where possible, never lose entered data.
-   **Clear feedback:** visible loading, success, empty and error
    states; empty states explain what to do next.
-   **Accessible and inclusive:** WCAG 2.2 AA, keyboard navigation,
    visible focus, sufficient contrast, touch targets on mobile, names
    and addresses that fit real-world formats.
-   **Respect for sensitive data:** show compensation, bank details and
    documents only to people who need them, and make that visible
    (e.g. "Only HR Admins can see this").
-   **Validate with people:** run quick usability checks on key flows
    (setup, onboarding, leave request) and record real findings in the
    case study; mark them "planned" until done.

## 13. Product case study

Include a **case-study-ready structure** in the project
documentation/portfolio content, but do not fabricate research, business
outcomes, user quotes or metrics.

### Case study title

**Designing and building an HRIS for organization setup and employee
lifecycle management**

### Case study structure

1.  **Overview** --- HRIS web application; product type; target users;
    project status.
2.  **Problem** --- HR information and employee lifecycle workflows need
    a consistent, secure digital workspace. Validate the actual customer
    problem and current process before stating specifics.
3.  **Role and collaboration** --- Product design, design systems and
    implementation. Confirm collaborators and responsibilities; do not
    invent team members.
4.  **Discovery** --- Document stakeholder interviews, user research,
    workflow mapping and competitive research only after they are
    conducted. Mark uncompleted research as planned.
5.  **Product strategy** --- Explain why the MVP focuses on organization
    configuration, employee records, onboarding, leave and core HR
    operations.
6.  **Design process** --- Figma audit, information architecture, user
    flows, component system, high-fidelity screens and usability
    validation.
7.  **Key decisions** --- Explain decisions such as step-based
    organization setup, structured employee profiles, save-and-resume
    onboarding, role-based access and effective-dated history.
8.  **Solution** --- Show the implemented app and the workflows it
    supports. Use real screenshots from the completed product.
9.  **Validation and outcomes** --- Add actual usability findings, task
    success, onboarding completion, performance and adoption metrics
    after measurement. Use "Not measured yet" until data exists.
10. **Learnings and next steps** --- Document real implementation
    challenges, product trade-offs and future improvements.

Do not add invented impact numbers, fake testimonials or fictional user
research. The case study should evolve as the product is designed, built
and tested.

## 14. Recommended technical stack

Use this stack unless the repository already has a compatible
established stack:

-   **Next.js + TypeScript** for the web application.
-   **Tailwind CSS** and accessible reusable UI primitives.
-   **PostgreSQL** for relational HR data.
-   **Supabase** for managed Postgres, authentication and private file
    storage.
-   **Vercel** for frontend deployment.
-   Transactional email provider for invitations, password resets and
    notifications.
-   Error monitoring and uptime checks for production.

Use database migrations and typed data access. Keep secrets in
environment variables. Never expose service-role credentials to client
code.

## 15. Initial data model

Design relational tables/entities for:

-   Organization
-   User
-   OrganizationMembership / Role
-   Branch or Location
-   Entity
-   Department
-   EmployeeGrade
-   Employee
-   EmployeeDependants / Contacts
-   EducationRecord
-   CompensationElement
-   EmployeeCompensation
-   LeaveType
-   LeaveBalance / LeaveLedger
-   LeaveRequest
-   TrainingCategory / TrainingRecord
-   PromotionRecord
-   EmployeeDocument
-   Policy / Acknowledgement
-   AuditEvent

All tenant-owned records must be scoped to an organization. Add foreign
keys, indexes, uniqueness constraints and archival behavior. Use
effective dates for compensation and employment changes where
applicable.

## 16. Security and privacy requirements

-   Enforce tenant isolation in database policies and server
    authorization.
-   Apply least-privilege permissions, especially for compensation, bank
    details and documents.
-   Use secure authentication, email verification, password reset,
    session management and rate limiting.
-   Keep document buckets private and issue signed URLs only after
    authorization.
-   Audit important record changes, role changes, approvals and exports.
-   Validate all inputs server-side.
-   Use separate development, staging and production environments.
-   Back up the database and test restore procedures.
-   Review applicable Nigerian data protection requirements with
    qualified counsel before production use; define privacy notice,
    lawful basis, retention and data-subject request procedures.

## 17. Non-functional requirements

-   Responsive web app; desktop optimized for HR workflows, mobile
    usable for employee self-service.
-   Target WCAG 2.2 AA for key workflows.
-   Server-side pagination, filtering and validation.
-   No silent data loss; onboarding progress must persist.
-   Useful loading, empty, success and error states.
-   Automated tests for critical business rules and access control.
-   Maintainable TypeScript, linting, reusable components and documented
    setup.

## 18. Build plan

### Phase 0 --- Inspect and plan

-   Inspect repository and existing stack before changing files.
-   Inspect Figma frames and extract design tokens/assets.
-   Identify incomplete business rules and create a `DECISIONS.md`.
-   Create a route map, schema plan and implementation checklist.

### Phase 1 --- Foundation

-   Set up Next.js/TypeScript, linting, formatting and component
    structure.
-   Configure Supabase project, migrations, authentication and tenant
    model.
-   Create design tokens and app shell.
-   Build the landing page structure on the design system (final
    product screenshots are added in Phase 5).
-   Set up staging deployment and environment variables.

### Phase 2 --- Organization configuration

-   Account settings and organization profile.
-   Locations, entities, departments, grades and compensation elements.

### Phase 3 --- Employee system

-   Employee directory and profile.
-   Add/edit employee.
-   Onboarding invitations, save/resume, review and completion.
-   Documents and acknowledgements.

### Phase 4 --- HR workflows

-   Compensation records and history.
-   Leave request and approval.
-   Training records.
-   Grade/promotion history.
-   Dashboard and exports.

### Phase 5 --- Quality and launch

-   Unit, integration and end-to-end tests.
-   Role/tenant security tests.
-   Accessibility and responsive checks, including the landing page.
-   Replace landing page placeholders with real product screenshots.
-   Production monitoring, backup and restore validation.
-   Pilot with a real organization using approved test data.
-   Resolve launch blockers and deploy production.

## 19. Definition of done

A feature is complete only when: - It matches the Figma intent and is
responsive. - All controls perform their intended actions. - Data
persists and server-side validation is implemented. - Permissions are
enforced and tested. - Loading, empty, error and success states exist. -
Tests pass and no critical/high defects remain. - It is deployed to
staging and accepted by the product owner.

## 20. Instructions to Claude Code

When starting work:

1.  Read this file fully.
2.  Inspect the current repository, package manager, dependencies,
    routes and existing conventions before editing.
3.  Do not replace or delete existing work without understanding it.
4.  Inspect the linked Figma file in Dev Mode; use actual frames, assets
    and component properties as the design reference.
5.  If a Figma integration is available, retrieve design context and a
    screenshot for each screen being implemented. If the design response
    is sparse, inspect relevant child frames before coding.
6.  Build in small, reviewable phases. Do not generate the entire app as
    one unverified code dump.
7.  For each phase, report files changed, functionality implemented,
    tests run, blockers and decisions needed.
8.  Use realistic demo data only in development; clearly label it and
    never present it as real customer data.
9.  Do not fabricate business rules, brand assets, case-study metrics or
    user research. Add unresolved questions to `DECISIONS.md`.
10. Keep this brief and the project README updated as implementation
    decisions change.

11. Treat this as a web app with a public landing page at `/`; apply
    the human-centred UI/UX principles in section 12B to every screen.
12. Add open landing page questions to `DECISIONS.md`: product name and
    tagline, primary call to action (self-serve sign-up vs request a
    demo), whether pricing is shown, and contact details.

**First task:** Inspect the repository and Figma. Produce a short
implementation plan, identify missing product decisions, and establish
the foundation before implementing the first screen.
