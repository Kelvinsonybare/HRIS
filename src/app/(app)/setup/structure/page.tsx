import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSetupContext, getStructure } from "@/lib/setup/data";
import { setupHref } from "@/lib/setup/steps";
import { SetupFrame } from "../setup-frame";
import { StructureEditor } from "./structure-editor";

export const metadata: Metadata = { title: "Entities & departments · Setup" };

export default async function StructureStep() {
  const { org } = await getSetupContext();
  if (org.setupStep < 3 && !org.setupCompletedAt) redirect(setupHref(org.setupStep < 2 ? 1 : 2));
  const { entities, departments } = await getStructure(org.id);

  return (
    <SetupFrame organizationName={org.name} current={3} reached={org.setupStep} completed={!!org.setupCompletedAt}>
      <StructureEditor
        entities={entities}
        departments={departments}
        backHref={setupHref(2)}
        completed={!!org.setupCompletedAt}
      />
    </SetupFrame>
  );
}
