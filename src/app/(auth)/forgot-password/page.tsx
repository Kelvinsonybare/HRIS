import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="text-ink text-2xl font-bold">Forgot your password?</h1>
      <p className="text-ink-muted mt-1 mb-8 text-sm">
        Enter the email you sign in with and we&apos;ll send you a link to choose a new one.
      </p>
      <ForgotPasswordForm />
      <p className="text-ink-muted mt-8 text-center text-sm">
        <Link href="/sign-in" className="text-accent-700 font-medium hover:underline">
          Back to sign in
        </Link>
      </p>
    </>
  );
}
