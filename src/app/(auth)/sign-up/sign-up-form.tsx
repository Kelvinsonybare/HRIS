"use client";

import Link from "next/link";
import { useActionState } from "react";
import { MailCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { PASSWORD_MIN } from "@/lib/auth/schemas";
import { AuthFooter, AuthHeading, authLinkClass } from "../auth-heading";
import { resendConfirmation, signUp, type FormState } from "../actions";

const idle: FormState = { status: "idle" };

export function SignUpForm() {
  const [state, action] = useActionState(signUp, idle);
  const [resendState, resendAction] = useActionState(resendConfirmation, idle);

  if (state.status === "success") {
    return (
      <div>
        <AuthHeading title="Check your inbox" icon={MailCheck}>
          We&apos;ve sent a confirmation link to <strong className="text-ink">{state.values?.email}</strong>.
        </AuthHeading>
        <ol className="text-ink space-y-3 text-[0.95rem]">
          {[
            "Open the email from HRIS. If it isn't there after a few minutes, check your spam folder.",
            "Click the link on this device, in this browser. The link works once.",
            "You'll be signed in and taken to set up your organization.",
          ].map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="bg-surface-muted text-brand-600 grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        {resendState.message && (
          <Alert className="mt-6" tone={resendState.status === "success" ? "success" : "error"}>
            {resendState.message}
          </Alert>
        )}
        <form action={resendAction} className="mt-8 flex flex-wrap items-center gap-3">
          <input type="hidden" name="email" value={state.values?.email ?? ""} />
          <SubmitButton variant="secondary" shape="pill" pendingLabel="Sending…">
            Send the link again
          </SubmitButton>
          <Link href="/sign-in" className={authLinkClass}>
            Go to sign in
          </Link>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AuthHeading title="Create your account">
        You&apos;ll set up your organization right after confirming your email.
      </AuthHeading>
      {state.message && <Alert tone="error">{state.message}</Alert>}
      <form action={action} noValidate className="space-y-5" key={JSON.stringify(state.values ?? {})}>
        <Field label="Full name" required error={state.fieldErrors?.fullName}>
          {(p) => <Input {...p} name="fullName" autoComplete="name" defaultValue={state.values?.fullName} autoFocus />}
        </Field>
        <Field label="Work email address" required error={state.fieldErrors?.email}>
          {(p) => (
            <Input
              {...p}
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              defaultValue={state.values?.email}
            />
          )}
        </Field>
        <Field
          label="Password"
          required
          hint={`At least ${PASSWORD_MIN} characters. A short phrase is easy to remember and hard to guess.`}
          error={state.fieldErrors?.password}
        >
          {(p) => <PasswordInput {...p} name="password" autoComplete="new-password" />}
        </Field>
        <SubmitButton className="w-full" size="lg" shape="pill" pendingLabel="Creating account…">
          Create account
        </SubmitButton>
      </form>
      <AuthFooter>
        Already have an account?{" "}
        <Link href="/sign-in" className={authLinkClass}>
          Sign in
        </Link>
      </AuthFooter>
    </div>
  );
}
