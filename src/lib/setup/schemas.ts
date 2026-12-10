import { z } from "zod";
import { CURRENCIES, DATE_FORMATS, TIME_ZONES } from "./options";

const CURRENCY_CODES = new Set(CURRENCIES.map((c) => c.code));
const ZONES = new Set(TIME_ZONES);

/** Trimmed text; empty becomes undefined so optional fields stay optional. */
const text = (max: number, tooLong: string) =>
  z
    .string()
    .trim()
    .max(max, tooLong)
    .transform((v) => (v === "" ? undefined : v));

/** Turns an organization name into a web-address-friendly slug. */
export function slugify(name: string): string {
  const base = name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50)
    .replace(/-+$/g, "");
  return base.length >= 3 ? base : `org-${base || "new"}`.replace(/-+$/g, "");
}

// ---------------------------------------------------------------------------
export const createOrganizationSchema = z.object({
  name: z.string().trim().min(2, "Enter your organization's name.").max(200, "Use 200 characters or fewer."),
});

// ---------------------------------------------------------------------------
// Step 1 — Account Settings (standards)
export const accountSettingsSchema = z.object({
  currencyCode: z.string().refine((v) => CURRENCY_CODES.has(v), "Choose a currency."),
  timeZone: z.string().refine((v) => ZONES.has(v), "Choose a time zone."),
  dateFormat: z.enum(DATE_FORMATS, { error: "Choose a date format." }),
  weekStartsOn: z.coerce.number().int().min(0).max(6, "Choose the first day of the week."),
  workingDays: z
    .array(z.coerce.number().int().min(0).max(6))
    .min(1, "Choose at least one working day.")
    .transform((days) => [...new Set(days)].sort((a, b) => a - b)),
});
export type AccountSettings = z.output<typeof accountSettingsSchema>;

// ---------------------------------------------------------------------------
// Step 2 — Organization Information
const PHONE = /^\+?[0-9 ()-]{6,20}$/;
const phone = (required: boolean) =>
  text(40, "Use 40 characters or fewer.").refine(
    (v) => (v === undefined ? !required : PHONE.test(v)),
    "Enter a phone number, like +234 801 234 5678.",
  );

const website = text(300, "Use 300 characters or fewer.")
  .transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
  .refine((v) => v === undefined || /^https?:\/\/[^\s/$.?#][^\s.]*\.[^\s]+$/i.test(v), {
    message: "Enter a web address, like company.com.",
  });

const email = text(254, "Use 254 characters or fewer.").refine(
  (v) => v === undefined || z.email().safeParse(v).success,
  "Enter an email address, like hr@company.com.",
);

const today = () => new Date().toISOString().slice(0, 10);
const startDate = z
  .string()
  .trim()
  .transform((v) => (v === "" ? undefined : v))
  .refine(
    (v) => v === undefined || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))),
    "Enter a valid date.",
  )
  .refine((v) => v === undefined || v <= today(), "The start date can't be in the future.");

const branches = z
  .array(z.string().trim().max(500, "Each address must be 500 characters or fewer."))
  .max(200, "You can add up to 200 branch addresses here.")
  .transform((list) => {
    const seen = new Set<string>();
    return list.filter((a) => a && !seen.has(a.toLowerCase()) && seen.add(a.toLowerCase()));
  });

const numberOfBranches = z
  .string()
  .trim()
  .transform((v) => (v === "" ? undefined : Number(v)))
  .refine((v) => v === undefined || (Number.isInteger(v) && v >= 0 && v <= 10000), "Enter a whole number, 0 or more.");

/** Fields every save checks: formats and lengths only. */
const organizationInfoShape = {
  companyType: text(100, "Use 100 characters or fewer."),
  companyStartDate: startDate,
  numberOfBranches,
  primaryPhone: phone(false),
  secondaryPhone: phone(false),
  companyEmail: email,
  companyWebsite: website,
  country: text(100, "Use 100 characters or fewer."),
  state: text(100, "Use 100 characters or fewer."),
  city: text(100, "Use 100 characters or fewer."),
  headquartersAddress: text(500, "Use 500 characters or fewer."),
  branchAddresses: branches,
  vision: text(2000, "Use 2,000 characters or fewer."),
  mission: text(2000, "Use 2,000 characters or fewer."),
};

/** "Save for later": formats are checked, nothing is required yet. */
export const organizationInfoDraftSchema = z.object(organizationInfoShape);

const REQUIRED_MESSAGES = {
  companyType: "Enter the type of company.",
  primaryPhone: "Enter a phone number.",
  companyEmail: "Enter the company email address.",
  country: "Choose a country.",
  state: "Enter the state.",
  city: "Enter the city.",
  headquartersAddress: "Enter the headquarters address.",
} as const;

/**
 * "Save and continue": the fields marked required on the form must be filled.
 * Which fields are required is provisional until confirmed in Figma (D-27).
 */
export const organizationInfoSchema = organizationInfoDraftSchema.superRefine((v, ctx) => {
  for (const [key, message] of Object.entries(REQUIRED_MESSAGES)) {
    if (v[key as keyof typeof REQUIRED_MESSAGES] === undefined) ctx.addIssue({ code: "custom", path: [key], message });
  }
  if (v.numberOfBranches !== undefined && v.branchAddresses.length > v.numberOfBranches) {
    ctx.addIssue({
      code: "custom",
      path: ["numberOfBranches"],
      message: `You've listed ${v.branchAddresses.length} branch addresses. Update the number of branches to match.`,
    });
  }
});
export type OrganizationInfo = z.output<typeof organizationInfoDraftSchema>;
export const ORGANIZATION_REQUIRED_FIELDS = Object.keys(REQUIRED_MESSAGES) as (keyof typeof REQUIRED_MESSAGES)[];

// ---------------------------------------------------------------------------
// Step 3 — Entities & Departments
export const entitySchema = z.object({
  name: z.string().trim().min(1, "Enter the entity's name.").max(200, "Use 200 characters or fewer."),
  code: text(30, "Use 30 characters or fewer."),
});

export const departmentSchema = z.object({
  name: z.string().trim().min(1, "Enter the department's name.").max(200, "Use 200 characters or fewer."),
  entityId: z
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .refine((v) => v === undefined || z.uuid().safeParse(v).success, "Choose an entity from the list."),
});
