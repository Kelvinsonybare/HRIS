import Link from "next/link";

/**
 * PLACEHOLDER wordmark. Replace with the exact logo asset from Figma
 * (store it in /public/brand and keep its proportions) — DECISIONS.md D-01/D-02.
 */
export function BrandMark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="text-ink inline-flex items-center gap-2 rounded-md font-bold">
      <span aria-hidden className="bg-brand-600 text-ink-inverse grid size-8 place-items-center rounded-md text-sm">
        HR
      </span>
      <span>
        HRIS<span className="sr-only"> home</span>
      </span>
    </Link>
  );
}
