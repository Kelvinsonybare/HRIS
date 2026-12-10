import { describe, expect, it } from "vitest";
import { safeNextPath } from "./redirect";
import { fieldErrors, newPasswordSchema, signInSchema, signUpSchema } from "./schemas";

describe("safeNextPath", () => {
  it.each([
    ["/dashboard", "/dashboard"],
    ["/employees?page=2", "/employees?page=2"],
    ["/reset-password", "/reset-password"],
  ])("keeps relative path %s", (input, out) => expect(safeNextPath(input)).toBe(out));

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "",
    null,
    "dashboard",
    "/\u0000x",
  ])("rejects %s", (input) => expect(safeNextPath(input)).toBe("/dashboard"));
});

describe("auth schemas", () => {
  it("normalises email and requires a password on sign-in", () => {
    const r = signInSchema.safeParse({ email: "  Ada@Example.COM ", password: "" });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error)).toEqual({ password: "Enter your password." });
    const ok = signInSchema.parse({ email: "  Ada@Example.COM ", password: "x" });
    expect(ok.email).toBe("ada@example.com");
  });

  it("explains invalid email in plain language", () => {
    const r = signUpSchema.safeParse({ fullName: "Ada Obi", email: "ada@", password: "long-enough-pass" });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error).email).toMatch(/valid email/);
  });

  it("requires at least 10 characters for new passwords", () => {
    const r = signUpSchema.safeParse({ fullName: "Ada Obi", email: "ada@example.com", password: "short" });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error).password).toMatch(/at least 10/);
  });

  it("requires matching passwords when resetting", () => {
    const r = newPasswordSchema.safeParse({ password: "long-enough-pass", confirmPassword: "different-pass" });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrors(r.error).confirmPassword).toMatch(/don't match/);
  });
});
