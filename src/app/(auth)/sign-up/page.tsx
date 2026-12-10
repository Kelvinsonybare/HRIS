import type { Metadata } from "next";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = { title: "Create an account" };

/** The heading lives in the form, so the "Check your inbox" state can replace it. */
export default function SignUpPage() {
  return <SignUpForm />;
}
