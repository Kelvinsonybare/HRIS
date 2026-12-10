"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, HandCoins, Lock, ScrollText, Users, type LucideIcon } from "lucide-react";
import { can, type Role } from "@/lib/auth/roles";
import { cn } from "@/lib/cn";

const VIEWERS: { role: Role; label: string; short: string }[] = [
  { role: "hr_admin", label: "HR Admin", short: "HR Admin" },
  { role: "line_manager", label: "Line Manager", short: "Manager" },
  { role: "employee", label: "Employee", short: "Employee" },
];

type Row = { icon: LucideIcon; area: string; value: string; allowed: boolean };

/**
 * Every line is derived from the same permission map the app uses
 * (src/lib/auth/roles.ts), so this card can never promise more access
 * than a role really has.
 */
function rowsFor(role: Role): Row[] {
  const allEmployees = can(role, "employees.view_all");
  const team = can(role, "employees.view_team");
  return [
    {
      icon: Users,
      area: "Employee records",
      value: allEmployees ? "Everyone in the organization" : team ? "Their own team" : "Only their own profile",
      allowed: allEmployees || team,
    },
    {
      icon: HandCoins,
      area: "Salaries & pay",
      value: can(role, "compensation.view") ? "Can see and manage" : "Hidden from this role",
      allowed: can(role, "compensation.view"),
    },
    {
      icon: CalendarDays,
      area: "Leave",
      value: can(role, "leave.approve") ? "Request and approve" : "Request their own",
      allowed: can(role, "leave.approve"),
    },
    {
      icon: Building2,
      area: "Organization settings",
      value: can(role, "org.settings.manage") ? "Can change" : "View only",
      allowed: can(role, "org.settings.manage"),
    },
    {
      icon: ScrollText,
      area: "Change history",
      value: can(role, "audit.view") ? "Can review" : "Not visible",
      allowed: can(role, "audit.view"),
    },
  ];
}

export function RoleExplorer() {
  const [role, setRole] = useState<Role>("hr_admin");
  const viewer = VIEWERS.find((v) => v.role === role)!;
  const rows = rowsFor(role);
  const headingId = useId();
  const resultsId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="animate-rise bg-surface ring-line mx-auto w-full max-w-md overflow-hidden rounded-[2rem] shadow-[0_24px_60px_-20px_rgb(22_40_56/0.35)] ring-1 [animation-delay:150ms]"
    >
      {/* Coloured header band */}
      <div className="bg-brand-600 text-ink-inverse relative overflow-hidden px-7 pt-7 pb-12">
        <div aria-hidden className="bg-accent-500/25 absolute -top-16 -right-10 size-56 rounded-full blur-2xl" />
        <div aria-hidden className="bg-brand-400/40 absolute -bottom-20 -left-8 size-48 rounded-full blur-2xl" />
        <h2 id={headingId} className="font-display relative text-[2.1rem] leading-[0.95] uppercase">
          See HRIS through <span className="text-accent-500">their eyes</span>
        </h2>
        <p className="text-brand-100 relative mt-3 text-sm">Pick a person to see what they can access:</p>
        <div
          role="group"
          aria-label="View as"
          className="bg-surface relative mt-3 flex gap-1 rounded-full p-1.5 text-sm font-medium"
        >
          {VIEWERS.map((v) => (
            <button
              key={v.role}
              type="button"
              aria-pressed={v.role === role}
              aria-controls={resultsId}
              onClick={() => setRole(v.role)}
              className={cn(
                "flex-1 rounded-full px-3 py-2 transition-colors",
                v.role === role
                  ? "bg-brand-600 text-ink-inverse"
                  : "text-ink-muted hover:bg-surface-muted hover:text-ink",
              )}
            >
              {v.short}
            </button>
          ))}
        </div>
      </div>

      {/* White panel overlapping the band */}
      <div className="bg-surface relative -mt-7 rounded-t-[2rem] px-7 pt-6 pb-6">
        <div className="flex flex-wrap-reverse items-start justify-between gap-3">
          <div>
            <p className="text-ink-muted text-sm">Viewing as</p>
            <p
              key={role}
              className="animate-rise font-display text-ink text-4xl leading-none whitespace-nowrap uppercase"
            >
              {viewer.label}
            </p>
          </div>
          <span className="bg-surface-muted text-ink inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium">
            <Lock aria-hidden className="size-3.5" />
            Checked on the server
          </span>
        </div>

        <ul id={resultsId} aria-live="polite" className="divide-line border-line mt-4 divide-y border-t">
          {rows.map(({ icon: Icon, area, value, allowed }) => (
            <li key={area} className="flex items-center gap-4 py-2.5">
              <span
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-full border",
                  allowed ? "border-accent-300 bg-accent-100 text-accent-700" : "border-line text-ink-subtle",
                )}
              >
                <Icon aria-hidden className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="text-ink-subtle block text-xs">{area}</span>
                <span className={cn("block font-medium", allowed ? "text-ink" : "text-ink-muted")}>{value}</span>
              </span>
            </li>
          ))}
        </ul>

        <p className="text-ink-subtle mt-4 text-xs">
          Access rules as designed for each role. Some of these areas are still being built.
        </p>

        <Link
          href="/sign-up"
          className="bg-brand-600 text-ink-inverse hover:bg-brand-700 mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-full text-base font-medium transition-colors"
        >
          Get started
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </section>
  );
}
