import type { Metadata } from "next";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = { title: "Reset your password" };

/** The heading lives in the form, so the "Check your inbox" state can replace it. */
export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
