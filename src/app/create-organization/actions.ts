"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACTIVE_ORG_COOKIE } from "@/lib/auth/session";
import { fieldErrors } from "@/lib/auth/schemas";
import { createOrganizationSchema, slugify } from "@/lib/setup/schemas";
import { createClient } from "@/lib/supabase/server";
import type { SetupFormState } from "../(app)/setup/form-state";

export async function createOrganization(_prev: SetupFormState, fd: FormData): Promise<SetupFormState> {
  const raw = fd.get("name");
  const values = { name: typeof raw === "string" ? raw : "" };
  const parsed = createOrganizationSchema.safeParse(values);
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/sign-in?next=/create-organization");

  // The web address must be unique; add a short suffix if the name is taken.
  const base = slugify(parsed.data.name);
  let orgId: string | null = null;
  for (let attempt = 0; attempt < 4 && !orgId; attempt++) {
    const slug = attempt === 0 ? base : `${base.slice(0, 45)}-${Math.random().toString(36).slice(2, 6)}`;
    const { data, error } = await supabase.rpc("create_organization", { org_name: parsed.data.name, org_slug: slug });
    if (!error) orgId = data as string;
    else if (error.code !== "23505") {
      console.error("create_organization failed", error);
      return {
        status: "error",
        message: "We couldn't create your organization. Please try again in a moment.",
        values,
      };
    }
  }
  if (!orgId) {
    return { status: "error", message: "We couldn't create your organization. Please try again.", values };
  }

  (await cookies()).set(ACTIVE_ORG_COOKIE, orgId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  redirect("/setup/account");
}
