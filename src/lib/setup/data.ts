import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { can } from "@/lib/auth/roles";
import { requireOrgContext } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import type { DateFormat } from "./options";

export type SetupOrganization = {
  id: string;
  name: string;
  setupStep: number;
  setupCompletedAt: string | null;
  currencyCode: string | null;
  timeZone: string | null;
  dateFormat: DateFormat | null;
  weekStartsOn: number | null;
  workingDays: number[] | null;
  companyType: string | null;
  companyStartDate: string | null;
  numberOfBranches: number | null;
  primaryPhone: string | null;
  secondaryPhone: string | null;
  companyEmail: string | null;
  companyWebsite: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  headquartersAddress: string | null;
  vision: string | null;
  mission: string | null;
};

const ORG_COLUMNS =
  "id, name, setup_step, setup_completed_at, currency_code, time_zone, date_format, week_starts_on, working_days, " +
  "company_type, company_start_date, number_of_branches, primary_phone, secondary_phone, company_email, " +
  "company_website, country, state, city, headquarters_address, vision, mission";

/**
 * Loads the active organization for setup. Only roles that may manage
 * organization settings get in; everyone else goes to the dashboard.
 * The database enforces the same rule on every write.
 */
export const getSetupContext = cache(async () => {
  const ctx = await requireOrgContext();
  if (!can(ctx.active.role, "org.settings.manage")) redirect("/dashboard");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .select(ORG_COLUMNS)
    .eq("id", ctx.active.organizationId)
    .single<Record<string, unknown>>();
  if (error || !data) throw new Error(`Could not load organization: ${error?.message ?? "not found"}`);

  const org: SetupOrganization = {
    id: data.id as string,
    name: data.name as string,
    setupStep: data.setup_step as number,
    setupCompletedAt: data.setup_completed_at as string | null,
    currencyCode: data.currency_code as string | null,
    timeZone: data.time_zone as string | null,
    dateFormat: data.date_format as DateFormat | null,
    weekStartsOn: data.week_starts_on as number | null,
    workingDays: data.working_days as number[] | null,
    companyType: data.company_type as string | null,
    companyStartDate: data.company_start_date as string | null,
    numberOfBranches: data.number_of_branches as number | null,
    primaryPhone: data.primary_phone as string | null,
    secondaryPhone: data.secondary_phone as string | null,
    companyEmail: data.company_email as string | null,
    companyWebsite: data.company_website as string | null,
    country: data.country as string | null,
    state: data.state as string | null,
    city: data.city as string | null,
    headquartersAddress: data.headquarters_address as string | null,
    vision: data.vision as string | null,
    mission: data.mission as string | null,
  };
  return { ctx, org, supabase };
});

export async function getBranchAddresses(organizationId: string): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("locations")
    .select("name, address")
    .eq("organization_id", organizationId)
    .eq("is_headquarters", false)
    .is("archived_at", null)
    .order("created_at");
  if (error) throw new Error(`Could not load branches: ${error.message}`);
  return (data ?? []).map((l) => l.address ?? l.name);
}

export type EntityRow = { id: string; name: string; code: string | null };
export type DepartmentRow = { id: string; name: string; entityId: string | null };

export async function getStructure(organizationId: string) {
  const supabase = await createClient();
  const [entities, departments] = await Promise.all([
    supabase
      .from("entities")
      .select("id, name, code")
      .eq("organization_id", organizationId)
      .is("archived_at", null)
      .order("name"),
    supabase
      .from("departments")
      .select("id, name, entity_id")
      .eq("organization_id", organizationId)
      .is("archived_at", null)
      .order("name"),
  ]);
  if (entities.error) throw new Error(`Could not load entities: ${entities.error.message}`);
  if (departments.error) throw new Error(`Could not load departments: ${departments.error.message}`);
  return {
    entities: (entities.data ?? []) as EntityRow[],
    departments: (departments.data ?? []).map((d) => ({
      id: d.id,
      name: d.name,
      entityId: d.entity_id,
    })) as DepartmentRow[],
  };
}
