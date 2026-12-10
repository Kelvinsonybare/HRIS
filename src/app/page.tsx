import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  ClipboardCheck,
  FileLock2,
  GraduationCap,
  HandCoins,
  KeyRound,
  ListChecks,
  ScrollText,
  ShieldCheck,
  UserRoundCheck,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Anton } from "next/font/google";
import { RoleExplorer } from "@/components/landing/role-explorer";
import { BrandMark } from "@/components/shell/brand-mark";
import { cn } from "@/lib/cn";

/*
 * Public landing page (brief §12A, §12B).
 * Copy rules: describe only what the product does or is being built to do,
 * mark what isn't released yet, and never add testimonials, customer logos,
 * user counts or certifications that don't exist.
 * Product name, tagline and main call to action await approval (DECISIONS.md D-03).
 */

/** Heavy display face for landing headlines only (DECISIONS.md D-26). */
const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap" });

/** True facts about the current build, shown where other sites put ratings. */
const FACTS: { icon: LucideIcon; label: string }[] = [
  { icon: KeyRound, label: "Role-based access" },
  { icon: ScrollText, label: "Automatic change history" },
  { icon: BadgeCheck, label: "Email-verified sign-in" },
];

const pill =
  "inline-flex h-13 items-center justify-center gap-2 rounded-full px-7 text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

export const metadata: Metadata = {
  title: { absolute: "HRIS — HR that works for your people" },
  description:
    "Set up your organization, keep employee records in one place and run onboarding, leave and training — with access limited to the people who need it.",
};

type Status = "available" | "in-progress" | "planned";

const STATUS_LABEL: Record<Status, string> = {
  available: "Available now",
  "in-progress": "In development",
  planned: "Coming next",
};

/** Update these as features ship, so the page never over-promises. */
const WORKFLOWS: { icon: LucideIcon; title: string; body: string; status: Status }[] = [
  {
    icon: Building2,
    title: "Organization setup",
    body: "A guided, three-step setup for your company details, branches, entities and departments. Stop at any point and pick up where you left off.",
    status: "in-progress",
  },
  {
    icon: Users,
    title: "Employee records",
    body: "One searchable profile per person — personal, employment, leave, training and documents, grouped the way HR actually looks for them.",
    status: "planned",
  },
  {
    icon: ClipboardCheck,
    title: "Onboarding",
    body: "Invite new starters by email. They fill in their own details, upload documents and accept policies — and can save and come back later.",
    status: "planned",
  },
  {
    icon: CalendarDays,
    title: "Leave",
    body: "Employees see their balance and request time off; managers approve in a click. Every decision is time-stamped.",
    status: "planned",
  },
  {
    icon: GraduationCap,
    title: "Training & career history",
    body: "Keep training records, grades and promotions with their dates, so history is never overwritten.",
    status: "planned",
  },
  {
    icon: HandCoins,
    title: "Compensation records",
    body: "Store pay elements and their history with effective dates — visible only to the roles you allow. (HRIS records pay; it doesn't run payroll.)",
    status: "planned",
  },
];

const AUDIENCES: { icon: LucideIcon; who: string; points: string[] }[] = [
  {
    icon: ListChecks,
    who: "HR teams",
    points: ["Set up your structure once", "Keep every record in one place", "See what needs attention today"],
  },
  {
    icon: UsersRound,
    who: "Line managers",
    points: ["See your own team only", "Approve requests without email chains", "Know who's away and when"],
  },
  {
    icon: UserRoundCheck,
    who: "Employees",
    points: ["Complete onboarding at your own pace", "Check your leave balance", "Keep your details up to date"],
  },
];

const STEPS = [
  { title: "Create your account", body: "Sign up with your work email and confirm it from your inbox." },
  { title: "Set up your organization", body: "Add your company details, branches and departments — save as you go." },
  {
    title: "Bring your people in",
    body: "Add or invite employees, then run onboarding, leave and training from one place.",
  },
];

/** Facts about how the current build works — not certifications. */
const SECURITY: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: ShieldCheck,
    title: "Your organization's data stays yours",
    body: "Every record belongs to one organization, and the database itself refuses to show it to anyone outside it.",
  },
  {
    icon: KeyRound,
    title: "People see only what their role allows",
    body: "Owners, HR, managers, employees and finance each get their own level of access — checked on the server, not just hidden on screen.",
  },
  {
    icon: ScrollText,
    title: "Every change leaves a trail",
    body: "Changes to organization records are logged automatically with who made them and when.",
  },
  {
    icon: BadgeCheck,
    title: "Verified sign-in",
    body: "Accounts confirm their email address before first use, and passwords must be at least 10 characters.",
  },
];

export default function Home() {
  return (
    <div className={cn(display.variable, "bg-surface text-ink")}>
      <a
        href="#main"
        className="focus:bg-surface focus:shadow-overlay sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      {/* Header */}
      <header className="bg-surface/90 supports-[backdrop-filter]:bg-surface/75 sticky top-0 z-30 border-b border-transparent backdrop-blur">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <BrandMark />
          <nav aria-label="Page" className="hidden items-center gap-1 text-[0.95rem] font-medium md:flex">
            {[
              ["Features", "#features"],
              ["How it works", "#how-it-works"],
              ["Security", "#security"],
            ].map(([label, href]) => (
              <a key={href} href={href} className="hover:bg-surface-muted rounded-full px-4 py-2">
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <Link href="/sign-in" className="hover:bg-surface-muted rounded-full px-4 py-2 text-[0.95rem] font-medium">
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="bg-brand-600 text-ink-inverse hover:bg-brand-700 hidden rounded-full px-5 py-2.5 text-[0.95rem] font-medium sm:inline-flex"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 pt-10 pb-20 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-10 lg:pt-16 lg:pb-28">
          <div className="animate-rise">
            <p className="bg-accent-100 text-accent-700 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium">
              <span className="bg-accent-700 size-1.5 rounded-full" />
              Early access — rolling out in stages
            </p>
            <h1 className="font-display text-brand-600 mt-6 text-[3.4rem] leading-[0.92] tracking-[-0.01em] uppercase sm:text-7xl lg:text-[5.6rem]">
              HR that works for <span className="text-accent-700">your people</span>
            </h1>
            <p className="text-ink-muted mt-7 max-w-lg text-lg sm:text-xl">
              One calm place for employee records and everyday HR. Everyone sees exactly what they need — and nothing
              they shouldn&apos;t.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/sign-up" className={cn(pill, "bg-brand-600 text-ink-inverse hover:bg-brand-700")}>
                Get started
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              <a href="#how-it-works" className={cn(pill, "bg-accent-100 text-brand-600 hover:bg-accent-300/60")}>
                See how it works
              </a>
            </div>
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
          <RoleExplorer />
        </section>

        {/* Who it's for */}
        <section aria-labelledby="audiences" className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
          <h2
            id="audiences"
            className="font-display text-brand-600 max-w-3xl text-5xl leading-[0.95] uppercase sm:text-6xl"
          >
            Made for the people HR serves
          </h2>
          <p className="text-ink-muted mt-5 max-w-xl text-lg">
            Every screen starts from one question: what does this person need to get done right now?
          </p>
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {AUDIENCES.map(({ icon: Icon, who, points }, i) => (
              <li
                key={who}
                className={cn(
                  "rounded-[2rem] p-8",
                  i === 0 && "bg-brand-600 text-ink-inverse",
                  i === 1 && "bg-accent-100",
                  i === 2 && "bg-surface-muted",
                )}
              >
                <span
                  className={cn(
                    "grid size-12 place-items-center rounded-full",
                    i === 0 ? "text-accent-300 bg-white/10" : "bg-surface text-accent-700",
                  )}
                >
                  <Icon aria-hidden className="size-6" />
                </span>
                <h3 className="font-display mt-6 text-3xl uppercase">{who}</h3>
                <ul className="mt-4 space-y-3">
                  {points.map((p) => (
                    <li key={p} className={cn("flex gap-2.5", i === 0 ? "text-brand-100" : "text-ink-muted")}>
                      <BadgeCheck
                        aria-hidden
                        className={cn("mt-0.5 size-4.5 shrink-0", i === 0 ? "text-accent-300" : "text-accent-700")}
                      />
                      {p}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        {/* Workflows */}
        <section id="features" aria-labelledby="features-title" className="bg-surface-muted scroll-mt-20 py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <h2
                id="features-title"
                className="font-display text-brand-600 max-w-2xl text-5xl leading-[0.95] uppercase sm:text-6xl"
              >
                The core of HR, done carefully
              </h2>
              <p className="text-ink-muted max-w-sm">
                We&apos;re building in the open. Each area says honestly whether it&apos;s ready yet.
              </p>
            </div>
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {WORKFLOWS.map(({ icon: Icon, title, body, status }) => (
                <li key={title} className="bg-surface flex flex-col rounded-[2rem] p-8">
                  <div className="flex items-start justify-between gap-3">
                    <span className="bg-accent-100 text-accent-700 grid size-12 place-items-center rounded-full">
                      <Icon aria-hidden className="size-5" />
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-medium",
                        status === "available" && "bg-success-soft text-success",
                        status === "in-progress" && "bg-brand-600 text-ink-inverse",
                        status === "planned" && "border-line text-ink-muted border",
                      )}
                    >
                      {STATUS_LABEL[status]}
                    </span>
                  </div>
                  <h3 className="mt-6 text-xl font-medium">{title}</h3>
                  <p className="text-ink-muted mt-2">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          aria-labelledby="how-title"
          className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 sm:px-8"
        >
          <h2
            id="how-title"
            className="font-display text-brand-600 max-w-3xl text-5xl leading-[0.95] uppercase sm:text-6xl"
          >
            Up and running in three steps
          </h2>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="border-line rounded-[2rem] border p-8">
                <span aria-hidden className="font-display text-accent-300 text-7xl leading-none">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-6 text-xl font-medium">
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.title}
                </h3>
                <p className="text-ink-muted mt-2">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Security */}
        <section id="security" aria-labelledby="security-title" className="scroll-mt-20 px-3 sm:px-5">
          <div className="bg-brand-600 text-ink-inverse relative mx-auto max-w-[90rem] overflow-hidden rounded-[2.5rem] py-20 sm:py-24">
            <div
              aria-hidden
              className="bg-accent-500/20 absolute -top-32 -right-24 size-[28rem] rounded-full blur-3xl"
            />
            <div className="relative mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr]">
              <div>
                <span className="grid size-12 place-items-center rounded-full bg-white/10">
                  <FileLock2 aria-hidden className="text-accent-300 size-6" />
                </span>
                <h2 id="security-title" className="font-display mt-6 text-5xl leading-[0.95] uppercase sm:text-6xl">
                  Employee data is personal. <span className="text-accent-500">We treat it that way.</span>
                </h2>
                <p className="text-brand-100 mt-5 text-lg">
                  Privacy isn&apos;t a setting you have to remember. It&apos;s how HRIS is built — and it&apos;s covered
                  by automated security tests.
                </p>
              </div>
              <ul className="grid gap-4 sm:grid-cols-2">
                {SECURITY.map(({ icon: Icon, title, body }) => (
                  <li key={title} className="rounded-[1.75rem] bg-white/[0.06] p-7">
                    <Icon aria-hidden className="text-accent-300 size-6" />
                    <h3 className="mt-4 text-lg font-medium">{title}</h3>
                    <p className="text-brand-100 mt-2 text-sm">{body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Final call to action */}
        <section aria-labelledby="cta-title" className="mx-auto max-w-7xl px-5 py-24 text-center sm:px-8 sm:py-32">
          <h2
            id="cta-title"
            className="font-display text-brand-600 mx-auto max-w-4xl text-5xl leading-[0.92] uppercase sm:text-7xl"
          >
            Give your people a better <span className="text-accent-700">HR experience</span>
          </h2>
          <p className="text-ink-muted mx-auto mt-6 max-w-xl text-lg">
            Create your account and set up your organization. You can stop and come back at any step.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/sign-up" className={cn(pill, "bg-brand-600 text-ink-inverse hover:bg-brand-700")}>
              Get started
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <Link href="/sign-in" className={cn(pill, "bg-accent-100 text-brand-600 hover:bg-accent-300/60")}>
              Sign in
            </Link>
          </div>
          <p className="text-ink-muted mt-5 text-sm">No payment details needed.</p>
        </section>
      </main>

      <footer className="border-line border-t">
        <div className="text-ink-muted mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <BrandMark />
          <nav aria-label="Legal" className="flex flex-wrap gap-6">
            <Link href="/privacy" className="hover:text-ink hover:underline">
              Privacy notice
            </Link>
            <Link href="/terms" className="hover:text-ink hover:underline">
              Terms of use
            </Link>
            <Link href="/sign-in" className="hover:text-ink hover:underline">
              Sign in
            </Link>
          </nav>
          <p>© {COPYRIGHT_YEAR} HRIS</p>
        </div>
      </footer>
    </div>
  );
}

// Fixed at build time so the page stays fully static.
const COPYRIGHT_YEAR = 2026;
