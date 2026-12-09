import { describe, expect, it } from "vitest";
import { PERMISSIONS, ROLES, can, isRole } from "./roles";

describe("role permissions", () => {
  it("owner has every permission", () => {
    for (const p of PERMISSIONS) expect(can("owner", p)).toBe(true);
  });

  it("employees cannot see compensation, audit or other employees", () => {
    expect(can("employee", "compensation.view")).toBe(false);
    expect(can("employee", "audit.view")).toBe(false);
    expect(can("employee", "employees.view_all")).toBe(false);
    expect(can("employee", "self.service")).toBe(true);
  });

  it("only owners manage members", () => {
    const managers = ROLES.filter((r) => can(r, "org.members.manage"));
    expect(managers).toEqual(["owner"]);
  });

  it("compensation is visible only to owner, HR admin and finance viewer (matches RLS)", () => {
    const viewers = ROLES.filter((r) => can(r, "compensation.view"));
    expect(viewers.sort()).toEqual(["finance_viewer", "hr_admin", "owner"]);
  });

  it("structure is managed only by owner and HR admin (matches RLS)", () => {
    const writers = ROLES.filter((r) => can(r, "org.structure.manage"));
    expect(writers.sort()).toEqual(["hr_admin", "owner"]);
  });

  it("denies when there is no role", () => {
    expect(can(null, "self.service")).toBe(false);
    expect(isRole("superuser")).toBe(false);
    expect(isRole("hr_admin")).toBe(true);
  });
});
