import type { FieldErrors } from "@/lib/auth/schemas";

export type SetupFormState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: FieldErrors;
  /** What the person typed, put back into the form after an error. */
  values?: Record<string, string | string[]>;
  /** Changes on every save so forms can reset or show a fresh message. */
  savedAt?: number;
};

export const idleState: SetupFormState = { status: "idle" };
