import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isRole, type Role } from "./roles";

export const ACTIVE_ORG_COOKIE = "hris_active_org";

export type Membership = {
  organizationId: string;
  organizationName: string;
  role: Role;
};

export type SessionContext = {
  user: { id: string; email: string | null };
  memberships: Membership[];
  active: Membership | null;
};

/**
 * Data Access Layer entry point: the verified user plus their memberships.
 * Memberships are read through RLS, so a user only ever sees their own.
 * Deduplicated per request with React cache().
 */
export const getSessionContext = cache(async (): Promise<SessionContext | null> => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  if (!claims?.sub) return null;

  const { data: rows, error } = await supabase
    .from("organization_members")
    .select("organization_id, role, organizations!inner(name, archived_at)")
    .eq("user_id", claims.sub)
    .eq("status", "active");
  if (error) throw new Error(`Could not load memberships: ${error.message}`);

  const memberships: Membership[] = (rows ?? []).flatMap((row) => {
    const org = Array.isArray(row.organizations) ? row.organizations[0] : row.organizations;
    if (!org || org.archived_at || !isRole(row.role)) return [];
    return [{ organizationId: row.organization_id, organizationName: org.name, role: row.role }];
  });

  const preferred = (await cookies()).get(ACTIVE_ORG_COOKIE)?.value;
  const active = memberships.find((m) => m.organizationId === preferred) ?? memberships[0] ?? null;

  return {
    user: { id: claims.sub, email: typeof claims.email === "string" ? claims.email : null },
    memberships,
    active,
  };
});

/** For pages inside the signed-in app: redirects when there is no session or organization. */
export async function requireOrgContext(): Promise<SessionContext & { active: Membership }> {
  const ctx = await getSessionContext();
  if (!ctx) redirect("/sign-in");
  if (!ctx.active) redirect("/create-organization");
  return ctx as SessionContext & { active: Membership };
}
