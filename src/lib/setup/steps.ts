import type { Route } from "next";

/** The three setup steps, worded as in the Figma setup screens. */
export const SETUP_STEPS = [
  {
    number: 1,
    slug: "account",
    label: "Account Settings",
    description: "Configure standards used in your organization",
  },
  {
    number: 2,
    slug: "organization",
    label: "Organization Information",
    description: "Organization information to get the system up and running",
  },
  {
    number: 3,
    slug: "structure",
    label: "Entities & Departments",
    description: "Configure entities and departments in your organization",
  },
] as const;

export type SetupStepNumber = (typeof SETUP_STEPS)[number]["number"];

export const setupHref = (n: SetupStepNumber) => `/setup/${SETUP_STEPS[n - 1].slug}` as Route;

/** Stepper items: steps up to the furthest one reached can be revisited. */
export function stepperItems(reached: number) {
  return SETUP_STEPS.map((s) => ({
    label: s.label,
    description: s.description,
    href: s.number <= reached ? setupHref(s.number) : undefined,
  }));
}
