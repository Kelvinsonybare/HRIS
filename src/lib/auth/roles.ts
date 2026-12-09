/**
 * Role → permission map used by the UI to decide what to *show*.
 * It mirrors the database RLS policies but is never the security boundary:
 * every protected read/write is enforced again by Postgres RLS and server code.
 * Keep this file in sync with supabase/migrations when policies change.
 */

export const ROLES = ["owner", "hr_admin", "hr_officer", "line_manager", "employee", "finance_viewer"] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  owner: "Organization Owner",
  hr_admin: "HR Admin",
  hr_officer: "HR Officer",
  line_manager: "Line Manager",
  employee: "Employee",
  finance_viewer: "Finance / Compensation Viewer",
};

export const PERMISSIONS = [
  "org.settings.manage",
  "org.members.manage",
  "org.structure.view",
  "org.structure.manage",
  "employees.view_all",
  "employees.view_team",
  "employees.manage",
  "onboarding.manage",
  "compensation.view",
  "compensation.manage",
  "leave.request",
  "leave.approve",
  "leave.configure",
  "training.manage",
  "documents.manage",
  "audit.view",
  "exports.run",
  "self.service",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const HR_CORE: Permission[] = [
  "org.structure.view",
  "employees.view_all",
  "employees.manage",
  "onboarding.manage",
  "leave.approve",
  "training.manage",
  "documents.manage",
];

// HR Officer scope is "according to assigned permissions" in the brief; this
// is a provisional default pending a product decision (see DECISIONS.md D-07).
const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  owner: PERMISSIONS,
  hr_admin: [
    ...HR_CORE,
    "org.settings.manage",
    "org.structure.manage",
    "compensation.view",
    "compensation.manage",
    "leave.configure",
    "audit.view",
    "exports.run",
    "leave.request",
    "self.service",
  ],
  hr_officer: [...HR_CORE, "leave.request", "self.service"],
  line_manager: ["org.structure.view", "employees.view_team", "leave.approve", "leave.request", "self.service"],
  employee: ["org.structure.view", "leave.request", "self.service"],
  finance_viewer: ["org.structure.view", "compensation.view", "exports.run", "self.service"],
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export function permissionsFor(role: Role): ReadonlySet<Permission> {
  return new Set(ROLE_PERMISSIONS[role]);
}

export function can(role: Role | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}
