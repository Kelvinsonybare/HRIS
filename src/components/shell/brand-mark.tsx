import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * PLACEHOLDER wordmark. Replace with the exact logo asset from Figma
 * (store it in /public/brand and keep its proportions) — DECISIONS.md D-02.
 */
export function BrandMark({ href = "/", inverse = false }: { href?: string; inverse?: boolean }) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2 rounded-md font-bold", inverse ? "text-ink-inverse" : "text-ink")}
    >
      <span
        aria-hidden
        className={cn(
          "grid size-8 place-items-center rounded-md text-sm",
          inverse ? "bg-ink-inverse text-brand-600" : "bg-brand-600 text-ink-inverse",
        )}
      >
        HR
      </span>
      <span>
        HRIS<span className="sr-only"> home</span>
      </span>
    </Link>
  );
}
