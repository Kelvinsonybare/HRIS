"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/auth/redirect";
import {
  emailOnlySchema,
  fieldErrors,
  newPasswordSchema,
  signInSchema,
  signUpSchema,
  type FieldErrors,
} from "@/lib/auth/schemas";
import { getSiteUrl } from "@/lib/site-url";

export type FormState = {
  status: "idle" | "error" | "success";
  /** Message for the whole form (shown in an alert above the fields). */
  message?: string;
  fieldErrors?: FieldErrors;
  /** Non-secret values to put back in the form after an error. */
  values?: Record<string, string>;
  /** Lets the sign-in form offer "resend confirmation email". */
  unconfirmedEmail?: string;
};

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v : "";
};

const SOMETHING_WRONG = "Something went wrong on our side. Please try again in a moment.";

function friendlyAuthError(code: string | undefined, fallback: string): string {
  switch (code) {
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Too many attempts. Please wait a few minutes and try again.";
    case "weak_password":
      return "Choose a longer or less common password.";
    case "same_password":
      return "Your new password must be different from your current one.";
    case "signup_disabled":
      return "New sign-ups are turned off. Ask your HR administrator for an invitation.";
    default:
      return fallback;
  }
}

export async function signIn(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = { email: str(fd, "email") };
  const parsed = signInSchema.safeParse({ email: str(fd, "email"), password: str(fd, "password") });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        status: "error",
        message: "Please confirm your email address first. Check your inbox for the link we sent.",
        unconfirmedEmail: parsed.data.email,
        values,
      };
    }
    if (error.code === "invalid_credentials") {
      // Same message whether the email exists or not.
      return { status: "error", message: "That email and password don't match. Please try again.", values };
    }
    return { status: "error", message: friendlyAuthError(error.code, SOMETHING_WRONG), values };
  }

  redirect(safeNextPath(str(fd, "next")));
}

export async function signUp(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = { fullName: str(fd, "fullName"), email: str(fd, "email") };
  const parsed = signUpSchema.safeParse({
    fullName: str(fd, "fullName"),
    email: str(fd, "email"),
    password: str(fd, "password"),
  });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  const site = await getSiteUrl();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${site}/auth/confirm?next=/dashboard`,
    },
  });
  if (error) {
    if (error.code === "email_address_invalid") {
      return {
        status: "error",
        fieldErrors: { email: "We can't send email to this address. Check it, or use a different one." },
        values,
      };
    }
    if (error.code === "email_address_not_authorized") {
      // Supabase's built-in test email only delivers to the project's team (DECISIONS.md D-12).
      return {
        status: "error",
        message:
          "We can't send a confirmation email to this address yet. HRIS is in early testing, so sign-up is limited to approved addresses.",
        values,
      };
    }
    if (error.code === "weak_password" || error.code === "validation_failed") {
      return { status: "error", fieldErrors: { password: friendlyAuthError("weak_password", error.message) }, values };
    }
    return { status: "error", message: friendlyAuthError(error.code, SOMETHING_WRONG), values };
  }

  // Supabase returns success for existing addresses too, so this does not reveal who has an account.
  return { status: "success", values: { email: parsed.data.email } };
}

export async function resendConfirmation(_prev: FormState, fd: FormData): Promise<FormState> {
  const parsed = emailOnlySchema.safeParse({ email: str(fd, "email") });
  if (!parsed.success) return { status: "error", message: "Enter a valid email address." };
  const supabase = await createClient();
  const site = await getSiteUrl();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: { emailRedirectTo: `${site}/auth/confirm?next=/dashboard` },
  });
  if (error) return { status: "error", message: friendlyAuthError(error.code, SOMETHING_WRONG) };
  return { status: "success", message: "We've sent a new confirmation link. It can take a minute to arrive." };
}

export async function requestPasswordReset(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = { email: str(fd, "email") };
  const parsed = emailOnlySchema.safeParse({ email: str(fd, "email") });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrors(parsed.error), values };

  const supabase = await createClient();
  const site = await getSiteUrl();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${site}/auth/confirm?next=/reset-password`,
  });
  if (error && (error.code === "over_email_send_rate_limit" || error.code === "over_request_rate_limit")) {
    return { status: "error", message: friendlyAuthError(error.code, SOMETHING_WRONG), values };
  }
  // Always the same answer, so the form can't be used to find out who has an account.
  return { status: "success", values: { email: parsed.data.email } };
}

export async function updatePassword(_prev: FormState, fd: FormData): Promise<FormState> {
  const parsed = newPasswordSchema.safeParse({
    password: str(fd, "password"),
    confirmPassword: str(fd, "confirmPassword"),
  });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrors(parsed.error) };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) {
    return {
      status: "error",
      message: "Your reset link has expired or was already used. Request a new one from the sign-in page.",
    };
  }
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    if (error.code === "weak_password" || error.code === "same_password") {
      return { status: "error", fieldErrors: { password: friendlyAuthError(error.code, error.message) } };
    }
    return { status: "error", message: friendlyAuthError(error.code, SOMETHING_WRONG) };
  }
  redirect("/dashboard?notice=password-updated");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/sign-in?notice=signed-out");
}
