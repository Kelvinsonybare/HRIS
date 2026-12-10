import { redirect } from "next/navigation";
import { getSetupContext } from "@/lib/setup/data";
import { setupHref, type SetupStepNumber } from "@/lib/setup/steps";

/** /setup resumes at the furthest step reached. */
export default async function SetupIndex() {
  const { org } = await getSetupContext();
  redirect(setupHref(Math.min(Math.max(org.setupStep, 1), 3) as SetupStepNumber));
}
