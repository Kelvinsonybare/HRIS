import type { Metadata } from "next";
import { Users } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireOrgContext } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Dashboard" };

// Foundation placeholder: real widgets (headcount, onboarding, pending leave)
// are built in Phase 4 from persisted data — never hardcoded metrics.
export default async function DashboardPage() {
  const ctx = await requireOrgContext();
  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`Welcome back. Here's what's happening at ${ctx.active.organizationName}.`}
      />
      <Card>
        <CardHeader title="People overview" />
        <CardBody>
          <EmptyState
            icon={Users}
            title="No employees yet"
            description="Once you add or invite employees, headcount, onboarding progress and leave requests will show up here."
          />
        </CardBody>
      </Card>
    </>
  );
}
