import { describe, expect, it } from "vitest";
import { navForRole } from "./navigation";

const labels = (role: Parameters<typeof navForRole>[0]) => navForRole(role).flatMap((g) => g.items.map((i) => i.label));

describe("navForRole", () => {
  it("shows employees only self-service items", () => {
    expect(labels("employee")).toEqual(["Dashboard", "Leave"]);
  });
  it("shows line managers their team instead of the full directory", () => {
    expect(labels("line_manager")).toContain("My team");
    expect(labels("line_manager")).not.toContain("Employees");
  });
  it("shows owners administration but not the duplicate team link", () => {
    expect(labels("owner")).toContain("Users & roles");
    expect(labels("owner")).not.toContain("My team");
  });
});
