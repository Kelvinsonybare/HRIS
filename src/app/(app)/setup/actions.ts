"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { fieldErrors } from "@/lib/auth/schemas";
import { getSetupContext } from "@/lib/setup/data";
import {
  accountSettingsSchema,
  departmentSchema,
  entitySchema,
  organizationInfoDraftSchema,
  organizationInfoSchema,
} from "@/lib/setup/schemas";
import { setupHref } from "@/lib/setup/steps";
import type { SetupFormState } from "./form-state";

const SOMETHING_WRONG = "We couldn't save that. Please try again in a moment.";
const NO_PERMISSION = "You don't have permission to change these settings. Ask your organization's owner.";

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
};
const all = (fd: FormData, k: string) => fd.getAll(k).filter((v): v is string => typeof v === "string");

type DbError = { code?: string; message?: string } | null;

function friendlyDbError(error: DbError, duplicate = "That name is already in use."): string {
  switch (error?.code) {
    case "23505":
      return duplicate;
    case "42501":
      return NO_PERMISSION;
    case "23514":
      return "Some details aren't in the right format. Check the highlighted fields and try again.";
    default:
      console.error("setup save failed", error);
      return SOMETHING_WRONG;
  }
}

// ---------------------------------------------------------------------------
// Step 1 — Account Settings
export async function saveAccountSettings(_prev: SetupFormState, fd: FormData): Promise<SetupFormState> {
  const values = {
    currencyCode: str(fd, "currencyCode"),
    timeZone: str(fd, "timeZone"),
    dateFormat: str(fd, "dateFormat"),
    weekStartsOn: str(fd, "weekStartsOn"),
    workingDays: all(fd, "workingDays"),
  };
  const parsed = accountSettingsSchema.safeParse(values);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
      values,
    };
  }

  const { org, supabase } = await getSetupContext();
  const d = parsed.data;
  // RLS only lets owners and HR admins update; a filtered update returns no row.
  const { data, error } = await supabase
    .from("organizations")
    .update({
      currency_code: d.currencyCode,
      time_zone: d.timeZone,
      date_format: d.dateFormat,
      week_starts_on: d.weekStartsOn,
      working_days: d.workingDays,
      setup_step: Math.max(org.setupStep, 2),
    })
    .eq("id", org.id)
    .select("id");
  if (error || !data?.length) {
    return { status: "error", message: error ? friendlyDbError(error) : NO_PERMISSION, values };
  }

  redirect(setupHref(2));
}

// ---------------------------------------------------------------------------
// Step 2 — Organization Information ("Save for later" or "Save and continue")
export async function saveOrganizationInfo(_prev: SetupFormState, fd: FormData): Promise<SetupFormState> {
  const intent = str(fd, "intent") === "continue" ? "continue" : "draft";
  const values = {
    companyType: str(fd, "companyType"),
    companyStartDate: str(fd, "companyStartDate"),
    numberOfBranches: str(fd, "numberOfBranches"),
    primaryPhone: str(fd, "primaryPhone"),
    secondaryPhone: str(fd, "secondaryPhone"),
    companyEmail: str(fd, "companyEmail"),
    companyWebsite: str(fd, "companyWebsite"),
    country: str(fd, "country"),
    state: str(fd, "state"),
    city: str(fd, "city"),
    headquartersAddress: str(fd, "headquartersAddress"),
    branchAddresses: all(fd, "branchAddresses"),
    vision: str(fd, "vision"),
    mission: str(fd, "mission"),
  };
  const schema = intent === "continue" ? organizationInfoSchema : organizationInfoDraftSchema;
  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    return {
      status: "error",
      message:
        intent === "continue"
          ? "A few details are missing or need fixing before you continue. Your progress isn't lost: you can also save for later."
          : "Some details aren't in the right format, so nothing was saved yet. Check the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
      values,
    };
  }

  const { org, supabase } = await getSetupContext();
  const d = parsed.data;
  const { data, error } = await supabase
    .from("organizations")
    .update({
      company_type: d.companyType ?? null,
      company_start_date: d.companyStartDate ?? null,
      number_of_branches: d.numberOfBranches ?? null,
      primary_phone: d.primaryPhone ?? null,
      secondary_phone: d.secondaryPhone ?? null,
      company_email: d.companyEmail ?? null,
      company_website: d.companyWebsite ?? null,
      country: d.country ?? null,
      state: d.state ?? null,
      city: d.city ?? null,
      headquarters_address: d.headquartersAddress ?? null,
      vision: d.vision ?? null,
      mission: d.mission ?? null,
      ...(intent === "continue" ? { setup_step: Math.max(org.setupStep, 3) } : {}),
    })
    .eq("id", org.id)
    .select("id");
  if (error || !data?.length) {
    return { status: "error", message: error ? friendlyDbError(error) : NO_PERMISSION, values };
  }

  const { error: locError } = await supabase.rpc("save_setup_locations", {
    org: org.id,
    hq_address: d.headquartersAddress ?? "",
    branch_addresses: d.branchAddresses,
  });
  if (locError) {
    return {
      status: "error",
      message: friendlyDbError(
        locError,
        "Two of your addresses clash with an existing location name. Make each branch address different.",
      ),
      values,
    };
  }

  if (intent === "continue") redirect(setupHref(3));
  return {
    status: "success",
    message: "Saved. You can leave and pick up from here at any time.",
    values,
    savedAt: Date.now(),
  };
}

// ---------------------------------------------------------------------------
// Step 3 — Entities & Departments
export async function addEntity(_prev: SetupFormState, fd: FormData): Promise<SetupFormState> {
  const values = { name: str(fd, "name"), code: str(fd, "code") };
  const parsed = entitySchema.safeParse(values);
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrors(parsed.error), values };

  const { org, supabase } = await getSetupContext();
  const { error } = await supabase
    .from("entities")
    .insert({ organization_id: org.id, name: parsed.data.name, code: parsed.data.code ?? null });
  if (error) {
    const duplicate = error.message?.includes("code")
      ? "Another entity already uses this code."
      : "You already have an entity with this name.";
    return { status: "error", message: friendlyDbError(error, duplicate), values };
  }
  refresh();
  return { status: "success", message: `Added ${parsed.data.name}.`, savedAt: Date.now() };
}

export async function addDepartment(_prev: SetupFormState, fd: FormData): Promise<SetupFormState> {
  const values = { name: str(fd, "name"), entityId: str(fd, "entityId") };
  const parsed = departmentSchema.safeParse(values);
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrors(parsed.error), values };

  const { org, supabase } = await getSetupContext();
  const { error } = await supabase.from("departments").insert({
    organization_id: org.id,
    name: parsed.data.name,
    entity_id: parsed.data.entityId ?? null,
  });
  if (error) {
    return {
      status: "error",
      message:
        error.code === "23503"
          ? "That entity no longer exists. Refresh the page and choose again."
          : friendlyDbError(error, "This entity already has a department with that name."),
      values,
    };
  }
  refresh();
  return { status: "success", message: `Added ${parsed.data.name}.`, savedAt: Date.now() };
}

/** Removing during setup archives the record, so nothing is lost from history. */
export async function removeStructureItem(_prev: SetupFormState, fd: FormData): Promise<SetupFormState> {
  const kind = str(fd, "kind");
  const id = str(fd, "id");
  if (kind !== "entity" && kind !== "department") return { status: "error", message: SOMETHING_WRONG };

  const { org, supabase } = await getSetupContext();

  if (kind === "entity") {
    const { count, error: countError } = await supabase
      .from("departments")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", org.id)
      .eq("entity_id", id)
      .is("archived_at", null);
    if (countError) return { status: "error", message: friendlyDbError(countError) };
    if (count) {
      return {
        status: "error",
        message: `This entity still has ${count} department${count === 1 ? "" : "s"}. Remove ${count === 1 ? "it" : "them"} first.`,
      };
    }
  }

  const table = kind === "entity" ? "entities" : "departments";
  const { data, error } = await supabase
    .from(table)
    .update({ archived_at: new Date().toISOString() })
    .eq("organization_id", org.id)
    .eq("id", id)
    .is("archived_at", null)
    .select("name");
  if (error || !data?.length) return { status: "error", message: error ? friendlyDbError(error) : SOMETHING_WRONG };
  refresh();
  return { status: "success", message: `Removed ${data[0].name}.`, savedAt: Date.now() };
}

export async function completeSetup(): Promise<void> {
  const { org, supabase } = await getSetupContext();
  if (org.setupStep < 3) redirect(setupHref(org.setupStep as 1 | 2));
  if (!org.setupCompletedAt) {
    const { error } = await supabase
      .from("organizations")
      .update({ setup_completed_at: new Date().toISOString() })
      .eq("id", org.id);
    if (error) throw new Error(`Could not finish setup: ${error.message}`);
  }
  redirect(org.setupCompletedAt ? "/dashboard" : "/dashboard?notice=setup-complete");
}
