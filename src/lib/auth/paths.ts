/** Routes reachable without signing in. Everything else requires a session. */
const PUBLIC_PATHS = [
  "/",
  "/privacy",
  "/terms",
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/auth",
  "/design-system",
];

const PUBLIC_PREFIXES = ["/auth/", "/onboarding/", "/invite/"];

export function isPublicPath(pathname: string): boolean {
  const path = pathname !== "/" ? pathname.replace(/\/+$/, "") : pathname;
  return PUBLIC_PATHS.includes(path) || PUBLIC_PREFIXES.some((p) => path.startsWith(p));
}
