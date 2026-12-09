"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { navForRole } from "@/lib/navigation";
import type { Role } from "@/lib/auth/roles";

function NavLinks({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const pathname = usePathname();
  // Icons are not serializable from server to client, so resolve the groups here.
  const groups = navForRole(role);
  return (
    <nav aria-label="Main" className="flex flex-col gap-6">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="text-ink-subtle mb-2 px-3 text-xs font-semibold tracking-wide uppercase">{group.label}</p>
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const base = item.href.split("?")[0];
              const active = pathname === base || pathname.startsWith(`${base}/`);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      active ? "bg-brand-50 text-brand-700" : "text-ink-muted hover:bg-surface-muted hover:text-ink",
                    )}
                  >
                    <Icon aria-hidden className="size-4.5 shrink-0" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function SidebarNav({ role }: { role: Role }) {
  return <NavLinks role={role} />;
}

export function MobileNav({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-ink-muted hover:bg-surface-muted grid size-10 place-items-center rounded-md"
        aria-label="Open navigation"
        aria-expanded={open}
      >
        <Menu aria-hidden className="size-5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="bg-ink/40 absolute inset-0" onClick={() => setOpen(false)} />
          <div className="bg-surface shadow-overlay absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col gap-6 overflow-y-auto p-4">
            <div className="flex items-center justify-between">
              <span className="text-ink font-bold">Menu</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-ink-muted hover:bg-surface-muted grid size-10 place-items-center rounded-md"
                aria-label="Close navigation"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <NavLinks role={role} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
