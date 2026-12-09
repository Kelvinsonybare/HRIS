import type { Metadata } from "next";
import { Card, CardBody } from "@/components/ui/card";

export const metadata: Metadata = { title: "Create your organization" };

// FOUNDATION PLACEHOLDER — becomes the first step of organization setup
// (calls the create_organization database function) in Phase 2.
export default function CreateOrganizationPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <Card className="w-full max-w-md">
        <CardBody className="space-y-2 py-8 text-center">
          <h1 className="text-xl font-bold">Create your organization</h1>
          <p className="text-ink-muted text-sm">
            You are signed in but not part of an organization yet. This flow is built in Phase 2.
          </p>
        </CardBody>
      </Card>
    </main>
  );
}
