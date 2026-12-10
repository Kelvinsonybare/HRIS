import Link from "next/link";
import { Anton } from "next/font/google";
import { ArrowLeft, BadgeCheck, KeyRound, ScrollText, type LucideIcon } from "lucide-react";
import { BrandMark } from "@/components/shell/brand-mark";
import { cn } from "@/lib/cn";

/**
 * Layout for sign-in, sign-up and password screens, in the landing page's
 * style (DECISIONS.md D-26): white page, Anton headline, a soft card for the form.
 * Copy follows the landing rules: only facts about the current build.
 */
const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap" });

const FACTS: { icon: LucideIcon; label: string }[] = [
  { icon: KeyRound, label: "Role-based access" },
  { icon: ScrollText, label: "Automatic change history" },
  { icon: BadgeCheck, label: "Email-verified sign-in" },
];

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={cn(display.variable, "bg-surface text-ink flex min-h-dvh flex-col")}>
      <header className="mx-auto flex h-18 w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <BrandMark />
        <Link
          href="/"
          className="hover:bg-surface-muted text-ink-muted hover:text-ink inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[0.95rem] font-medium"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Back to home
        </Link>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-5 pt-4 pb-16 sm:px-8 lg:grid-cols-[1fr_minmax(26rem,32rem)] lg:gap-16 lg:pb-24">
        <div className="hidden lg:block">
          <p className="bg-accent-100 text-accent-700 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium">
            <span className="bg-accent-700 size-1.5 rounded-full" />
            Early access — rolling out in stages
          </p>
          <p className="font-display text-brand-600 mt-6 text-7xl leading-[0.92] tracking-[-0.01em] uppercase xl:text-[5.2rem]">
            HR that works for <span className="text-accent-700">your people</span>
          </p>
          <p className="text-ink-muted mt-7 max-w-md text-lg">
            One calm place for employee records and everyday HR. Everyone sees exactly what they need — and nothing they
            shouldn&apos;t.
          </p>
          <ul aria-label="How HRIS protects your data" className="mt-10 flex flex-wrap gap-x-6 gap-y-3">
            {FACTS.map(({ icon: Icon, label }) => (
              <li key={label} className="text-ink flex items-center gap-2 text-sm font-medium">
                <span className="bg-surface-muted grid size-7 place-items-center rounded-full">
                  <Icon aria-hidden className="text-accent-700 size-3.5" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="border-line shadow-card bg-surface mx-auto w-full max-w-md rounded-[2rem] border p-7 sm:p-10 lg:max-w-none">
          {children}
        </div>
      </main>
    </div>
  );
}
