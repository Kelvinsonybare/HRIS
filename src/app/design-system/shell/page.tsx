import type { Metadata } from "next";
import { Users } from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { isRole, ROLES } from "@/lib/auth/roles";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = { title: "App shell preview", robots: { index: false } };

/** Static preview of the signed-in shell with DEMO data, for design review only. */
export default function ShellPreview(props: PageProps<"/design-system/shell">) {
  return (
    <Suspense>
      <Preview searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Preview({ searchParams }: { searchParams: PageProps<"/design-system/shell">["searchParams"] }) {
  const raw = (await searchParams).role;
  const role = isRole(raw) ? raw : "hr_admin";
  return (
    <AppShell
      user={{ email: "demo.user@example.test", organizationName: "Demo Organization (sample)", role, preview: true }}
    >
      <PageHeader
        title="Dashboard"
        description="Preview of the signed-in layout with sample data."
        breadcrumbs={[{ label: "Design system", href: "/design-system" }, { label: "App shell" }]}
        actions={<Badge tone="warning">Demo data</Badge>}
      />
      <Card className="mb-6">
        <CardHeader
          title="Preview as role"
          description="Navigation is filtered by role (display only; the database enforces access)."
        />
        <CardBody className="flex flex-wrap gap-2">
          {ROLES.map((r) => (
            <Link
              key={r}
              href={`/design-system/shell?role=${r}`}
              aria-current={r === role ? "true" : undefined}
              className="border-line-strong aria-[current=true]:border-brand-600 aria-[current=true]:bg-brand-50 aria-[current=true]:text-brand-700 rounded-full border px-3 py-1 text-sm"
            >
              {r}
            </Link>
          ))}
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="People overview" />
        <EmptyState
          icon={Users}
          title="No employees yet"
          description="Once you add or invite employees, headcount, onboarding progress and leave requests will show up here."
        />
      </Card>
    </AppShell>
  );
}
