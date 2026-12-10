import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getBranchAddresses, getSetupContext } from "@/lib/setup/data";
import { COMPANY_TYPE_SUGGESTIONS, COUNTRIES, SETUP_DEFAULTS } from "@/lib/setup/options";
import { setupHref } from "@/lib/setup/steps";
import { SetupFrame } from "../setup-frame";
import { OrganizationForm } from "./organization-form";

export const metadata: Metadata = { title: "Organization information · Setup" };

export default async function OrganizationStep() {
  const { org } = await getSetupContext();
  if (org.setupStep < 2 && !org.setupCompletedAt) redirect(setupHref(1));
  const branches = await getBranchAddresses(org.id);

  return (
    <SetupFrame organizationName={org.name} current={2} reached={org.setupStep} completed={!!org.setupCompletedAt}>
      <OrganizationForm
        countries={COUNTRIES}
        companyTypes={COMPANY_TYPE_SUGGESTIONS}
        backHref={setupHref(1)}
        today={new Date().toISOString().slice(0, 10)}
        initial={{
          companyType: org.companyType ?? "",
          companyStartDate: org.companyStartDate ?? "",
          numberOfBranches: org.numberOfBranches == null ? "" : String(org.numberOfBranches),
          primaryPhone: org.primaryPhone ?? "",
          secondaryPhone: org.secondaryPhone ?? "",
          companyEmail: org.companyEmail ?? "",
          companyWebsite: org.companyWebsite ?? "",
          country: org.country ?? SETUP_DEFAULTS.country,
          state: org.state ?? "",
          city: org.city ?? "",
          headquartersAddress: org.headquartersAddress ?? "",
          branchAddresses: branches,
          vision: org.vision ?? "",
          mission: org.mission ?? "",
        }}
      />
    </SetupFrame>
  );
}
