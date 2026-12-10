import type { ReactNode } from "react";
import { BrandMark } from "./brand-mark";
import { MobileNav, SidebarNav } from "./sidebar-nav";
import { ROLE_LABELS, type Role } from "@/lib/auth/roles";
import { LogOut } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";

export type ShellUser = {
  email: string | null;
  organizationName: string;
  role: Role;
  /** Design preview with demo data: hides actions that would touch a real session. */
  preview?: boolean;
};

/** Signed-in layout: sidebar on desktop, drawer on mobile, header with org + user. */
export function AppShell({ user, children }: { user: ShellUser; children: ReactNode }) {
  const initial = (user.email ?? "?").charAt(0).toUpperCase();
  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="focus:bg-surface focus:shadow-overlay sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <aside className="border-line bg-surface sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-8 overflow-y-auto border-r px-3 py-5 lg:flex">
        <div className="px-3">
          <BrandMark href="/dashboard" />
        </div>
        <SidebarNav role={user.role} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-line bg-surface/95 sticky top-0 z-30 flex h-16 items-center gap-3 border-b px-4 backdrop-blur sm:px-6">
          <MobileNav role={user.role} />
          <div className="min-w-0 flex-1">
            <p className="text-ink truncate text-sm font-semibold">{user.organizationName}</p>
            <p className="text-ink-subtle truncate text-xs">{ROLE_LABELS[user.role]}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-ink-muted hidden text-sm sm:inline">{user.email}</span>
            <span
              aria-hidden
              className="bg-accent-100 text-accent-700 grid size-9 place-items-center rounded-full text-sm font-semibold"
            >
              {initial}
            </span>
            {!user.preview && (
              <form action={signOut}>
                <button
                  type="submit"
                  className="text-ink-muted hover:bg-surface-muted hover:text-ink flex h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium"
                >
                  <LogOut aria-hidden className="size-4" />
                  <span className="hidden sm:inline">Sign out</span>
                  <span className="sr-only sm:hidden">Sign out</span>
                </button>
              </form>
            )}
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AppShellSkeleton() {
  return (
    <div className="flex min-h-dvh" aria-busy="true" aria-label="Loading your workspace">
      <div className="border-line bg-surface hidden w-64 border-r lg:block" />
      <div className="flex-1">
        <div className="border-line bg-surface h-16 border-b" />
        <div className="mx-auto max-w-7xl space-y-4 px-8 py-6">
          <div className="bg-surface-muted h-8 w-48 animate-pulse rounded-md" />
          <div className="bg-surface-muted h-40 animate-pulse rounded-lg" />
        </div>
      </div>
    </div>
  );
}
