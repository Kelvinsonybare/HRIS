import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/shell/brand-mark";
import { Alert } from "@/components/ui/alert";

/**
 * Honest placeholder for legal pages until counsel-approved text exists
 * (brief §16; DECISIONS.md D-14, B-07). Never publish invented legal terms.
 */
export function DraftLegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:px-8">
      <BrandMark />
      <h1 className="text-ink mt-10 text-3xl font-bold">{title}</h1>
      <Alert tone="info" className="mt-6">
        This page is being prepared with legal advice and isn&apos;t final yet. While HRIS is in early access, please
        use it with test information only — not real employee records.
      </Alert>
      <div className="text-ink-muted mt-8 space-y-4">{children}</div>
      <p className="mt-10">
        <Link href="/" className="text-accent-700 font-medium hover:underline">
          ← Back to home
        </Link>
      </p>
    </div>
  );
}
