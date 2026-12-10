import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthFooter, AuthHeading, authLinkClass } from "../auth-heading";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <>
      <AuthHeading title="Welcome back">Sign in to your HR workspace.</AuthHeading>
      <Suspense>
        <SignInForm />
      </Suspense>
      <AuthFooter>
        New to HRIS?{" "}
        <Link href="/sign-up" className={authLinkClass}>
          Create an account
        </Link>
      </AuthFooter>
    </>
  );
}
