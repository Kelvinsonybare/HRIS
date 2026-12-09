import { describe, expect, it } from "vitest";
import { isPublicPath } from "./paths";

describe("isPublicPath", () => {
  it.each(["/", "/sign-in", "/sign-in/", "/privacy", "/onboarding/abc123", "/auth/callback"])("%s is public", (p) =>
    expect(isPublicPath(p)).toBe(true),
  );
  it.each(["/dashboard", "/employees", "/organization/settings", "/sign-in-admin", "/onboardingx"])(
    "%s requires a session",
    (p) => expect(isPublicPath(p)).toBe(false),
  );
});
