import type { Metadata } from "next";
import { Users } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireOrgContext } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Dashboard" };

// Foundation placeholder: real widgets (headcount, onboarding, pending leave)
// are built in Phase 4 from persisted data — never hardcoded metrics.
export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const ctx = await requireOrgContext();
  const { notice } = await searchParams;
  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`Welcome back. Here's what's happening at ${ctx.active.organizationName}.`}
      />
      {notice === "password-updated" && (
        <Alert tone="success" className="mb-6">
          Your password has been changed.
        </Alert>
      )}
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
