"use client";

import Link from "next/link";
import { useActionState } from "react";
import { MailCheck } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { AuthFooter, AuthHeading, authLinkClass } from "../auth-heading";
import { requestPasswordReset, type FormState } from "../actions";

const idle: FormState = { status: "idle" };

export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordReset, idle);

  if (state.status === "success") {
    return (
      <div>
        <AuthHeading title="Check your inbox" icon={MailCheck}>
          If an account exists for <strong className="text-ink">{state.values?.email}</strong>, we&apos;ve sent a link
          to choose a new password. Open it in this browser. It works once and expires after a short time.
        </AuthHeading>
        <AuthFooter>
          <Link href="/sign-in" className={authLinkClass}>
            Back to sign in
          </Link>
        </AuthFooter>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AuthHeading title="Forgot your password?">
        Enter the email you sign in with and we&apos;ll send you a link to choose a new one.
      </AuthHeading>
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
        <SubmitButton className="w-full" size="lg" shape="pill" pendingLabel="Sending link…">
          Send reset link
        </SubmitButton>
      </form>
      <AuthFooter>
        <Link href="/sign-in" className={authLinkClass}>
          Back to sign in
        </Link>
      </AuthFooter>
    </div>
  );
}
