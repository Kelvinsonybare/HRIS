import type { Metadata } from "next";
import { DraftLegalPage } from "@/components/legal/draft-legal-page";

export const metadata: Metadata = { title: "Privacy notice" };

export default function PrivacyPage() {
  return (
    <DraftLegalPage title="Privacy notice">
      <p>
        The full privacy notice will explain what personal information HRIS holds, why, who can see it, how long it is
        kept, and how to ask for a copy or correction. It will be reviewed against applicable data protection law,
        including Nigerian data protection requirements, before HRIS is used with real employee data.
      </p>
      <p>
        What the product already does: each organization&apos;s data is kept separate, access depends on each
        person&apos;s role, and changes to organization records are logged.
      </p>
    </DraftLegalPage>
  );
}
