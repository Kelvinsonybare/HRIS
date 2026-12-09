import type { LucideIcon } from "lucide-react";
import {
  Building2,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  ScrollText,
  Settings,
  TrendingUp,
  UserCog,
  Users,
} from "lucide-react";
import { can, type Permission, type Role } from "@/lib/auth/roles";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  permission: Permission;
  /** Hide this item when the role also has this (broader) permission. */
  hiddenWith?: Permission;
};
export type NavGroup = { label: string; items: NavItem[] };

/** Navigation grouped by user task (brief §4). Filtered by role for display only. */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, permission: "self.service" }],
  },
  {
    label: "People",
    items: [
      { label: "Employees", href: "/employees", icon: Users, permission: "employees.view_all" },
      {
        label: "My team",
        href: "/employees?scope=team",
        icon: Users,
        permission: "employees.view_team",
        hiddenWith: "employees.view_all",
      },
      { label: "Leave", href: "/leave", icon: CalendarDays, permission: "leave.request" },
      { label: "Training", href: "/training", icon: GraduationCap, permission: "training.manage" },
      { label: "Grade & promotion", href: "/career/grade-promotion", icon: TrendingUp, permission: "employees.manage" },
    ],
  },
  {
    label: "Organization",
    items: [
      { label: "Structure", href: "/organization/entities", icon: Building2, permission: "org.structure.manage" },
      { label: "Settings", href: "/organization/settings", icon: Settings, permission: "org.settings.manage" },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Users & roles", href: "/admin/users", icon: UserCog, permission: "org.members.manage" },
      { label: "Audit log", href: "/admin/audit-log", icon: ScrollText, permission: "audit.view" },
    ],
  },
];

export function navForRole(role: Role): NavGroup[] {
  return NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => can(role, i.permission) && !(i.hiddenWith && can(role, i.hiddenWith))),
  })).filter((g) => g.items.length > 0);
}
