import type { Metadata } from "next";
import { getSetupContext } from "@/lib/setup/data";
import { CURRENCIES, SETUP_DEFAULTS, TIME_ZONES } from "@/lib/setup/options";
import { SetupFrame } from "../setup-frame";
import { AccountForm } from "./account-form";

export const metadata: Metadata = { title: "Account settings · Setup" };

export default async function AccountStep() {
  const { org } = await getSetupContext();
  return (
    <SetupFrame organizationName={org.name} current={1} reached={org.setupStep} completed={!!org.setupCompletedAt}>
      <AccountForm
        currencies={CURRENCIES}
        timeZones={TIME_ZONES}
        initial={{
          currencyCode: org.currencyCode ?? SETUP_DEFAULTS.currencyCode,
          timeZone: org.timeZone ?? SETUP_DEFAULTS.timeZone,
          dateFormat: org.dateFormat ?? SETUP_DEFAULTS.dateFormat,
          weekStartsOn: String(org.weekStartsOn ?? SETUP_DEFAULTS.weekStartsOn),
          workingDays: (org.workingDays ?? SETUP_DEFAULTS.workingDays).map(String),
        }}
      />
    </SetupFrame>
  );
}
