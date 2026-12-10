import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage() {
  return (
    <>
      <h1 className="text-ink text-2xl font-bold">Create your account</h1>
      <p className="text-ink-muted mt-1 mb-8 text-sm">
        You&apos;ll set up your organization right after confirming your email.
      </p>
      <SignUpForm />
      <p className="text-ink-muted mt-8 text-center text-sm">
        Already have an account?{" "}
        <Link href="/sign-in" className="text-accent-700 font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
