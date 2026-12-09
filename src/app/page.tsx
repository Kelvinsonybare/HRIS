import Link from "next/link";
import { BrandMark } from "@/components/shell/brand-mark";
import { buttonClasses } from "@/components/ui/button";

// FOUNDATION PLACEHOLDER — the creative landing page (brief §12A) replaces
// this once product name, tagline and call to action are confirmed (DECISIONS.md D-03).
export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-start justify-center gap-6 px-6">
      <BrandMark />
      <h1 className="text-ink text-4xl font-bold tracking-tight">HR that works for your people.</h1>
      <p className="text-ink-muted text-lg">
        Set up your organization, keep employee records in one place and run everyday HR tasks — securely.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/sign-in" className={buttonClasses("primary", "lg")}>
          Sign in
        </Link>
        <Link href="/design-system" className={buttonClasses("secondary", "lg")}>
          View design system
        </Link>
      </div>
      <p className="text-ink-subtle text-xs">Landing page placeholder — final design pending.</p>
    </main>
  );
}
