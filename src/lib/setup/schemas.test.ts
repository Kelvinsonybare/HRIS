import { describe, expect, it } from "vitest";
import {
  accountSettingsSchema,
  createOrganizationSchema,
  departmentSchema,
  organizationInfoDraftSchema,
  organizationInfoSchema,
  slugify,
} from "./schemas";
import { COUNTRIES, CURRENCIES, formatDate, TIME_ZONES } from "./options";
import { stepperItems } from "./steps";

const emptyInfo = {
  companyType: "",
  companyStartDate: "",
  numberOfBranches: "",
  primaryPhone: "",
  secondaryPhone: "",
  companyEmail: "",
  companyWebsite: "",
  country: "",
  state: "",
  city: "",
  headquartersAddress: "",
  branchAddresses: [] as string[],
  vision: "",
  mission: "",
};
const fullInfo = {
  ...emptyInfo,
  companyType: "Private limited company",
  primaryPhone: "+234 801 234 5678",
  companyEmail: "hr@acme.example",
  country: "Nigeria",
  state: "Lagos",
  city: "Ikeja",
  headquartersAddress: "1 Allen Avenue",
};

describe("slugify", () => {
  it("makes web-address-friendly slugs", () => {
    expect(slugify("Acme & Sons Ltd.")).toBe("acme-and-sons-ltd");
    expect(slugify("Café Ọ̀yọ́")).toBe("cafe-oyo");
  });
  it("always meets the database's 3-character minimum", () => {
    expect(slugify("AB")).toMatch(/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/);
    expect(slugify("!!")).toMatch(/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/);
  });
  it("caps length without a trailing dash", () => {
    const s = slugify("a".repeat(49) + " b");
    expect(s.length).toBeLessThanOrEqual(50);
    expect(s.endsWith("-")).toBe(false);
  });
});

describe("createOrganizationSchema", () => {
  it("requires a name of at least 2 characters", () => {
    expect(createOrganizationSchema.safeParse({ name: " A " }).success).toBe(false);
    expect(createOrganizationSchema.safeParse({ name: "Acme" }).success).toBe(true);
  });
});

describe("accountSettingsSchema", () => {
  const ok = {
    currencyCode: "NGN",
    timeZone: "Africa/Lagos",
    dateFormat: "DD/MM/YYYY",
    weekStartsOn: "1",
    workingDays: ["5", "1", "1", "3"],
  };
  it("accepts valid standards and normalizes working days", () => {
    const r = accountSettingsSchema.parse(ok);
    expect(r.workingDays).toEqual([1, 3, 5]);
    expect(r.weekStartsOn).toBe(1);
  });
  it("rejects unknown currencies, time zones and empty working days", () => {
    expect(accountSettingsSchema.safeParse({ ...ok, currencyCode: "XYZ1" }).success).toBe(false);
    expect(accountSettingsSchema.safeParse({ ...ok, timeZone: "Mars/Base" }).success).toBe(false);
    expect(accountSettingsSchema.safeParse({ ...ok, workingDays: [] }).success).toBe(false);
  });
});

describe("organization information", () => {
  it("lets an empty draft be saved for later", () => {
    expect(organizationInfoDraftSchema.safeParse(emptyInfo).success).toBe(true);
  });
  it("still checks formats in a draft", () => {
    const r = organizationInfoDraftSchema.safeParse({ ...emptyInfo, companyEmail: "nope" });
    expect(r.success).toBe(false);
  });
  it("requires the marked fields to continue", () => {
    const r = organizationInfoSchema.safeParse(emptyInfo);
    expect(r.success).toBe(false);
    const paths = r.success ? [] : r.error.issues.map((i) => i.path[0]);
    expect(paths).toEqual(
      expect.arrayContaining([
        "companyType",
        "primaryPhone",
        "companyEmail",
        "country",
        "state",
        "city",
        "headquartersAddress",
      ]),
    );
    expect(organizationInfoSchema.safeParse(fullInfo).success).toBe(true);
  });
  it("adds https:// to a bare website and rejects nonsense", () => {
    expect(organizationInfoDraftSchema.parse({ ...emptyInfo, companyWebsite: "acme.example" }).companyWebsite).toBe(
      "https://acme.example",
    );
    expect(organizationInfoDraftSchema.safeParse({ ...emptyInfo, companyWebsite: "not a site" }).success).toBe(false);
  });
  it("de-duplicates branch addresses and checks them against the branch count", () => {
    const r = organizationInfoDraftSchema.parse({
      ...emptyInfo,
      branchAddresses: ["12 Marina", "12 marina", " ", "4 Ring Rd"],
    });
    expect(r.branchAddresses).toEqual(["12 Marina", "4 Ring Rd"]);
    const tooMany = organizationInfoSchema.safeParse({
      ...fullInfo,
      numberOfBranches: "1",
      branchAddresses: ["A st", "B st"],
    });
    expect(tooMany.success).toBe(false);
  });
  it("refuses a start date in the future", () => {
    expect(organizationInfoDraftSchema.safeParse({ ...emptyInfo, companyStartDate: "2999-01-01" }).success).toBe(false);
  });
});

describe("departmentSchema", () => {
  it("accepts no entity, rejects a malformed one", () => {
    expect(departmentSchema.safeParse({ name: "Finance", entityId: "" }).success).toBe(true);
    expect(departmentSchema.safeParse({ name: "Finance", entityId: "abc" }).success).toBe(false);
  });
});

describe("options and steps", () => {
  it("builds complete choice lists", () => {
    expect(COUNTRIES).toContain("Nigeria");
    expect(COUNTRIES).not.toContain("Unknown Region");
    expect(CURRENCIES.some((c) => c.code === "NGN")).toBe(true);
    expect(TIME_ZONES).toContain("Africa/Lagos");
  });
  it("formats dates in each format", () => {
    const d = new Date(2026, 2, 31);
    expect(formatDate(d, "DD/MM/YYYY")).toBe("31/03/2026");
    expect(formatDate(d, "MM/DD/YYYY")).toBe("03/31/2026");
    expect(formatDate(d, "YYYY-MM-DD")).toBe("2026-03-31");
  });
  it("only links steps that have been reached", () => {
    expect(stepperItems(2).map((s) => !!s.href)).toEqual([true, true, false]);
  });
});
