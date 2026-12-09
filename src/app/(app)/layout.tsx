import { Suspense } from "react";
import { AppShell, AppShellSkeleton } from "@/components/shell/app-shell";
import { requireOrgContext } from "@/lib/auth/session";

// Every page in this group depends on the signed-in user, so navigation
// blocks on the server; the skeleton shows meanwhile.
export const instant = false;

async function AuthedShell({ children }: { children: React.ReactNode }) {
  const ctx = await requireOrgContext();
  return (
    <AppShell user={{ email: ctx.user.email, organizationName: ctx.active.organizationName, role: ctx.active.role }}>
      {children}
    </AppShell>
  );
}

export default function SignedInLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<AppShellSkeleton />}>
      <AuthedShell>{children}</AuthedShell>
    </Suspense>
  );
}
