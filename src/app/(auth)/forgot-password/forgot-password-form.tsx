"use client";

import { useActionState } from "react";
import { MailCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { requestPasswordReset, type FormState } from "../actions";

const idle: FormState = { status: "idle" };

export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordReset, idle);

  if (state.status === "success") {
    return (
      <div className="space-y-4 text-center">
        <span className="bg-accent-100 text-accent-700 mx-auto grid size-12 place-items-center rounded-full">
          <MailCheck aria-hidden className="size-6" />
        </span>
        <h2 className="text-ink text-xl font-bold">Check your inbox</h2>
        <p className="text-ink-muted text-sm">
          If an account exists for <strong className="text-ink">{state.values?.email}</strong>, we&apos;ve sent a link
          to choose a new password. The link works once and expires after a short time.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {state.message && <Alert tone="error">{state.message}</Alert>}
      <form action={action} noValidate className="space-y-5" key={state.values?.email ?? "initial"}>
        <Field label="Email address" required error={state.fieldErrors?.email}>
          {(p) => (
            <Input
              {...p}
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              defaultValue={state.values?.email}
              autoFocus
            />
          )}
        </Field>
        <SubmitButton className="w-full" size="lg" pendingLabel="Sending link…">
          Send reset link
        </SubmitButton>
      </form>
    </div>
  );
}
