import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <>
      <h1 className="text-ink text-2xl font-bold">Welcome back</h1>
      <p className="text-ink-muted mt-1 mb-8 text-sm">Sign in to your HR workspace.</p>
      <Suspense>
        <SignInForm />
      </Suspense>
      <p className="text-ink-muted mt-8 text-center text-sm">
        New to HRIS?{" "}
        <Link href="/sign-up" className="text-accent-700 font-medium hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
