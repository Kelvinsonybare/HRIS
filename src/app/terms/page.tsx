import type { Metadata } from "next";
import { DraftLegalPage } from "@/components/legal/draft-legal-page";

export const metadata: Metadata = { title: "Terms of use" };

export default function TermsPage() {
  return (
    <DraftLegalPage title="Terms of use">
      <p>
        The terms of use will set out how organizations and their people may use HRIS. They will be published here
        before HRIS is offered for real use.
      </p>
    </DraftLegalPage>
  );
}
