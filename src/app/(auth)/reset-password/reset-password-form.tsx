"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { PASSWORD_MIN } from "@/lib/auth/schemas";
import { updatePassword, type FormState } from "../actions";

const idle: FormState = { status: "idle" };

export function ResetPasswordForm() {
  const [state, action] = useActionState(updatePassword, idle);
  return (
    <div className="space-y-6">
      {state.message && <Alert tone="error">{state.message}</Alert>}
      <form action={action} noValidate className="space-y-5">
        <Field
          label="New password"
          required
          hint={`At least ${PASSWORD_MIN} characters.`}
          error={state.fieldErrors?.password}
        >
          {(p) => <PasswordInput {...p} name="password" autoComplete="new-password" autoFocus />}
        </Field>
        <Field label="Type it again" required error={state.fieldErrors?.confirmPassword}>
          {(p) => <PasswordInput {...p} name="confirmPassword" autoComplete="new-password" />}
        </Field>
        <SubmitButton className="w-full" size="lg" shape="pill" pendingLabel="Saving…">
          Save new password
        </SubmitButton>
      </form>
    </div>
  );
}
