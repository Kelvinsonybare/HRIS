import "server-only";

import { headers } from "next/headers";

/**
 * Absolute base URL for links in emails. Prefer the configured site URL;
 * fall back to the request host in development. Supabase additionally only
 * accepts redirect URLs on its allow-list (Authentication → URL Configuration).
 */
export async function getSiteUrl(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/+$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
