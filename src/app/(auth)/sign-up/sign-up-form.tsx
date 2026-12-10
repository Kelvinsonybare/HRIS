"use client";

import { useActionState } from "react";
import { MailCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { PASSWORD_MIN } from "@/lib/auth/schemas";
import { resendConfirmation, signUp, type FormState } from "../actions";

const idle: FormState = { status: "idle" };

export function SignUpForm() {
  const [state, action] = useActionState(signUp, idle);
  const [resendState, resendAction] = useActionState(resendConfirmation, idle);

  if (state.status === "success") {
    return (
      <div className="space-y-5 text-center">
        <span className="bg-accent-100 text-accent-700 mx-auto grid size-12 place-items-center rounded-full">
          <MailCheck aria-hidden className="size-6" />
        </span>
        <h2 className="text-ink text-xl font-bold">Check your inbox</h2>
        <p className="text-ink-muted text-sm">
          We&apos;ve sent a confirmation link to <strong className="text-ink">{state.values?.email}</strong>. Open it to
          activate your account. The link works once.
        </p>
        <p className="text-ink-muted text-sm">Nothing there after a few minutes? Check your spam folder, or:</p>
        {resendState.message && (
          <Alert tone={resendState.status === "success" ? "success" : "error"}>{resendState.message}</Alert>
        )}
        <form action={resendAction}>
          <input type="hidden" name="email" value={state.values?.email ?? ""} />
          <SubmitButton variant="secondary" pendingLabel="Sending…">
            Send the link again
          </SubmitButton>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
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
        <SubmitButton className="w-full" size="lg" pendingLabel="Creating account…">
          Create account
        </SubmitButton>
      </form>
    </div>
  );
}
