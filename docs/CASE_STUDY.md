# Designing and building an HRIS for organization setup and employee lifecycle management

> Case-study structure (brief §13). Sections are filled in only with real
> work and real evidence. No invented research, quotes or metrics.

## 1. Overview
- **Product:** HRIS web application (responsive, browser-based) with a public landing page.
- **Type:** B2B SaaS, multi-tenant.
- **Target users:** organization owners, HR admins/officers, line managers, employees, finance viewers.
- **Status:** In development — Phase 1 foundation complete (December 2026).

## 2. Problem
_To be written after validating the customer problem and current process._

## 3. Role and collaboration
_Confirm collaborators and responsibilities. Do not list anyone not confirmed._

## 4. Discovery
- Stakeholder interviews — **planned**
- User research — **planned**
- Workflow mapping — **planned**
- Competitive research — **planned**

## 5. Product strategy
MVP focuses on organization configuration, employee records, onboarding, leave
and core HR operations (brief §2). Payroll, recruitment, attendance and
performance management are deliberately out of scope.

## 6. Design process
- Figma audit — **pending access** (DECISIONS.md D-01)
- Information architecture — route map in `docs/IMPLEMENTATION_PLAN.md`
- Component system — provisional, `/design-system`
- Usability validation — **planned**

## 7. Key decisions (implementation so far)
- **Security in the database:** tenant isolation and roles enforced with Postgres Row Level Security and tested automatically, not by hiding buttons.
- **Audit by default:** every change to organization data is recorded by a database trigger.
- **Archive, don't delete:** HR records carry `archived_at`; history is preserved.
- **Human-centred UI rules:** plain-language labels and errors, optional fields marked, empty states that explain the next step, keyboard and screen-reader support built into the primitives.

## 8. Solution
_Real screenshots from the completed product go here._

## 9. Validation and outcomes
Not measured yet.

## 10. Learnings and next steps
_Document real challenges and trade-offs as they happen._
