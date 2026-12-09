import type { Metadata } from "next";
import { BrandMark } from "@/components/shell/brand-mark";
import { Card, CardBody } from "@/components/ui/card";

export const metadata: Metadata = { title: "Sign in" };

// FOUNDATION PLACEHOLDER — the real sign-in, sign-up, verification and
// password reset screens are the next implementation step (Phase 1b).
export default function SignInPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <Card className="w-full max-w-md">
        <CardBody className="space-y-4 py-8 text-center">
          <div className="flex justify-center">
            <BrandMark />
          </div>
          <h1 className="text-xl font-bold">Sign in</h1>
          <p className="text-ink-muted text-sm">
            The sign-in screen is being built next. This placeholder confirms that signed-out visitors are routed here.
          </p>
        </CardBody>
      </Card>
    </main>
  );
}
