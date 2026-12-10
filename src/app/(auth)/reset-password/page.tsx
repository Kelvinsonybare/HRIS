import type { Metadata } from "next";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return (
    <>
      <h1 className="text-ink text-2xl font-bold">Choose a new password</h1>
      <p className="text-ink-muted mt-1 mb-8 text-sm">You&apos;ll stay signed in after saving it.</p>
      <ResetPasswordForm />
    </>
  );
}
