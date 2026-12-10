import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, Users } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { buttonClasses } from "@/components/ui/button";
import { can } from "@/lib/auth/roles";
import { requireOrgContext } from "@/lib/auth/session";
import { SETUP_STEPS } from "@/lib/setup/steps";
import { createClient } from "@/lib/supabase/server";

/** Where setup stands, for people who can finish it. Null when done or not theirs to do. */
async function pendingSetupStep(organizationId: string): Promise<number | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("organizations")
    .select("setup_step, setup_completed_at")
    .eq("id", organizationId)
    .single();
  if (!data || data.setup_completed_at) return null;
  return data.setup_step as number;
}

export const metadata: Metadata = { title: "Dashboard" };

// Foundation placeholder: real widgets (headcount, onboarding, pending leave)
// are built in Phase 4 from persisted data — never hardcoded metrics.
export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const ctx = await requireOrgContext();
  const { notice } = await searchParams;
  const setupStep = can(ctx.active.role, "org.settings.manage")
    ? await pendingSetupStep(ctx.active.organizationId)
    : null;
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
      {notice === "setup-complete" && (
        <Alert tone="success" className="mb-6">
          Your organization is set up. You can change any of these details later from Settings.
        </Alert>
      )}
      {setupStep !== null && (
        <Card className="border-accent-300 bg-accent-100/40 mb-6">
          <CardBody className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
              <span className="bg-accent-100 text-accent-700 grid size-10 shrink-0 place-items-center rounded-full">
                <Building2 aria-hidden className="size-5" />
              </span>
              <div>
                <h2 className="text-ink font-semibold">Finish setting up {ctx.active.organizationName}</h2>
                <p className="text-ink-muted text-sm">
                  Step {setupStep} of {SETUP_STEPS.length}: {SETUP_STEPS[setupStep - 1]?.label}. Everything you&apos;ve
                  entered so far is saved.
                </p>
              </div>
            </div>
            <Link href="/setup" className={buttonClasses("primary", "md", "shrink-0")}>
              Continue setup
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </CardBody>
        </Card>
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
