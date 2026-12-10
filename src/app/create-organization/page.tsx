import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Building2 } from "lucide-react";
import { BrandMark } from "@/components/shell/brand-mark";
import { Card, CardBody } from "@/components/ui/card";
import { getSessionContext } from "@/lib/auth/session";
import { CreateOrganizationForm } from "./create-organization-form";

export const metadata: Metadata = { title: "Create your organization" };

async function Content() {
  const ctx = await getSessionContext();
  if (!ctx) redirect("/sign-in?next=/create-organization");
  const hasOrg = ctx.memberships.length > 0;

  return (
    <Card className="w-full max-w-md">
      <CardBody className="space-y-6 px-6 py-8 sm:px-8">
        <div className="space-y-2 text-center">
          <span className="bg-accent-100 text-accent-700 mx-auto grid size-12 place-items-center rounded-full">
            <Building2 aria-hidden className="size-6" />
          </span>
          <h1 className="text-ink text-xl font-bold">Create your organization</h1>
          <p className="text-ink-muted text-sm">
            Start with its name. Next, three short steps set up your standards, company details and structure. You can
            stop at any step and come back later.
          </p>
        </div>
        <CreateOrganizationForm />
        <p className="text-ink-subtle text-center text-xs">
          You&apos;ll be the organization&apos;s owner, with full access to its settings.
        </p>
        {hasOrg && (
          <p className="text-center text-sm">
            <Link href="/dashboard" className="text-accent-700 font-medium hover:underline">
              Back to your dashboard
            </Link>
          </p>
        )}
      </CardBody>
    </Card>
  );
}

export default function CreateOrganizationPage() {
  return (
    <main className="bg-surface-muted flex min-h-dvh flex-col items-center gap-8 px-4 py-12">
      <BrandMark />
      <Suspense fallback={<Card className="h-96 w-full max-w-md animate-pulse" />}>
        <Content />
      </Suspense>
    </main>
  );
}
