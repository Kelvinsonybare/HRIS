"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { cn } from "@/lib/cn";
import { authLinkClass } from "../auth-heading";
import { resendConfirmation, signIn, type FormState } from "../actions";

const NOTICES: Record<string, { tone: "success" | "info" | "error"; text: string }> = {
  "signed-out": { tone: "info", text: "You've been signed out." },
  "link-invalid": {
    tone: "error",
    text: "That link has expired, was already used, or was opened in a different browser from the one you signed up in. Sign in below — if your email isn't confirmed yet, you can ask for a new link.",
  },
};

const idle: FormState = { status: "idle" };

export function SignInForm() {
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const notice = NOTICES[params.get("notice") ?? ""];
  const [state, action] = useActionState(signIn, idle);
  const [resendState, resendAction] = useActionState(resendConfirmation, idle);

  return (
    <div className="space-y-6">
      {notice && state.status === "idle" && <Alert tone={notice.tone}>{notice.text}</Alert>}
      {state.message && (
        <Alert tone="error">
          {state.message}
          {state.unconfirmedEmail && resendState.status !== "success" && (
            <form action={resendAction} className="mt-2">
              <input type="hidden" name="email" value={state.unconfirmedEmail} />
              <SubmitButton variant="secondary" size="sm" shape="pill" pendingLabel="Sending…">
                Resend confirmation email
              </SubmitButton>
            </form>
          )}
        </Alert>
      )}
      {resendState.message && (
        <Alert tone={resendState.status === "success" ? "success" : "error"}>{resendState.message}</Alert>
      )}

      <form action={action} noValidate className="space-y-5" key={state.values?.email ?? "initial"}>
        <input type="hidden" name="next" value={next} />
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
        <Field label="Password" required error={state.fieldErrors?.password}>
          {(p) => <PasswordInput {...p} name="password" autoComplete="current-password" />}
        </Field>
        <div className="flex justify-end">
          <Link href="/forgot-password" className={cn(authLinkClass, "text-sm")}>
            Forgot your password?
          </Link>
        </div>
        <SubmitButton className="w-full" size="lg" shape="pill" pendingLabel="Signing in…">
          Sign in
        </SubmitButton>
      </form>
    </div>
  );
}
