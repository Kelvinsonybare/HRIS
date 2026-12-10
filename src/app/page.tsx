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
import { ProductPreview } from "@/components/landing/product-preview";
import { BrandMark } from "@/components/shell/brand-mark";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/cn";

/*
 * Public landing page (brief §12A, §12B).
 * Copy rules: describe only what the product does or is being built to do,
 * mark what isn't released yet, and never add testimonials, customer logos,
 * user counts or certifications that don't exist.
 * Product name, tagline and main call to action await approval (DECISIONS.md D-03).
 */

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
    <div className="bg-surface">
      <a
        href="#main"
        className="focus:bg-surface focus:shadow-overlay sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      {/* Header */}
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <BrandMark inverse />
          <nav aria-label="Page" className="text-brand-100 hidden items-center gap-7 text-sm md:flex">
            <a href="#features" className="hover:text-ink-inverse">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-ink-inverse">
              How it works
            </a>
            <a href="#security" className="hover:text-ink-inverse">
              Security
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/sign-in"
              className="text-ink-inverse rounded-md px-3 py-2 text-sm font-medium hover:bg-white/10"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="bg-ink-inverse text-brand-600 hover:bg-brand-50 hidden rounded-md px-4 py-2 text-sm font-medium sm:inline-flex"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="bg-brand-600 text-ink-inverse relative overflow-hidden pt-32 pb-24 sm:pt-36 lg:pb-32">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="bg-accent-500/15 absolute -top-40 -right-32 size-[34rem] rounded-full blur-3xl" />
            <div className="bg-brand-400/30 absolute -bottom-48 -left-24 size-[28rem] rounded-full blur-3xl" />
            <svg className="absolute inset-0 size-full opacity-[0.07]" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1.5" fill="white" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#dots)" />
            </svg>
          </div>

          <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr]">
            <div className="animate-rise">
              <p className="text-brand-100 mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium">
                <span className="bg-accent-500 size-1.5 rounded-full" />
                Early access — features are rolling out in stages
              </p>
              <h1 className="text-4xl leading-[1.08] font-bold tracking-tight sm:text-5xl lg:text-6xl">
                HR that works for <span className="text-accent-500">your people.</span>
              </h1>
              <p className="text-brand-100 mt-6 max-w-xl text-lg">
                One calm, dependable place for employee records and everyday HR — from setting up your organization to
                onboarding, leave and training. Built so everyone sees exactly what they need, and nothing they
                shouldn&apos;t.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link
                  href="/sign-up"
                  className="bg-ink-inverse text-brand-600 hover:bg-brand-50 inline-flex h-12 items-center gap-2 rounded-md px-7 text-sm font-medium tracking-wide uppercase transition-colors"
                >
                  Get started
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
                <a
                  href="#how-it-works"
                  className="text-ink-inverse inline-flex h-12 items-center rounded-md border border-white/25 px-6 text-sm font-medium tracking-wide uppercase transition-colors hover:bg-white/10"
                >
                  See how it works
                </a>
              </div>
              <p className="text-brand-200 mt-5 text-sm">No payment details needed.</p>
            </div>
            <ProductPreview />
          </div>
        </section>

        {/* Who it's for */}
        <section aria-labelledby="audiences" className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-accent-700 text-sm font-medium tracking-wide uppercase">Who it&apos;s for</p>
            <h2 id="audiences" className="text-ink mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Made for the people HR serves — not just HR.
            </h2>
            <p className="text-ink-muted mt-4 text-lg">
              Every screen starts from one question: what does this person need to get done right now?
            </p>
          </div>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {AUDIENCES.map(({ icon: Icon, who, points }) => (
              <li
                key={who}
                className="border-line bg-surface hover:shadow-card rounded-xl border p-7 transition-shadow"
              >
                <span className="bg-accent-100 text-accent-700 grid size-12 place-items-center rounded-full">
                  <Icon aria-hidden className="size-6" />
                </span>
                <h3 className="text-ink mt-5 text-xl font-medium">{who}</h3>
                <ul className="mt-4 space-y-2.5">
                  {points.map((p) => (
                    <li key={p} className="text-ink-muted flex gap-2.5">
                      <BadgeCheck aria-hidden className="text-accent-700 mt-0.5 size-4.5 shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        {/* Workflows */}
        <section id="features" aria-labelledby="features-title" className="bg-surface-muted scroll-mt-8 py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-accent-700 text-sm font-medium tracking-wide uppercase">Everyday HR, in one place</p>
                <h2 id="features-title" className="text-ink mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                  The core of HR, done carefully.
                </h2>
              </div>
              <p className="text-ink-muted max-w-sm">
                We&apos;re building in the open. Each area shows honestly whether it&apos;s ready yet.
              </p>
            </div>
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {WORKFLOWS.map(({ icon: Icon, title, body, status }) => (
                <li key={title} className="bg-surface shadow-card flex flex-col rounded-xl p-7">
                  <div className="flex items-start justify-between gap-3">
                    <span className="bg-brand-600 text-ink-inverse grid size-11 place-items-center rounded-lg">
                      <Icon aria-hidden className="size-5" />
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-medium",
                        status === "available" && "bg-success-soft text-success",
                        status === "in-progress" && "bg-accent-100 text-accent-700",
                        status === "planned" && "bg-surface-muted text-ink-muted",
                      )}
                    >
                      {STATUS_LABEL[status]}
                    </span>
                  </div>
                  <h3 className="text-ink mt-5 text-lg font-medium">{title}</h3>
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
          className="mx-auto max-w-7xl scroll-mt-8 px-5 py-24 sm:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-accent-700 text-sm font-medium tracking-wide uppercase">How it works</p>
            <h2 id="how-title" className="text-ink mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              From sign-up to your first employee, in three steps.
            </h2>
          </div>
          <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
            <span aria-hidden className="bg-line absolute top-6 right-[16%] left-[16%] hidden h-px md:block" />
            {STEPS.map((step, i) => (
              <li key={step.title} className="relative text-center">
                <span className="bg-brand-600 text-ink-inverse ring-surface relative mx-auto grid size-12 place-items-center rounded-full text-lg font-medium ring-8">
                  {i + 1}
                </span>
                <h3 className="text-ink mt-5 text-lg font-medium">{step.title}</h3>
                <p className="text-ink-muted mx-auto mt-2 max-w-xs">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Security */}
        <section
          id="security"
          aria-labelledby="security-title"
          className="bg-brand-600 text-ink-inverse scroll-mt-8 py-24"
        >
          <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <span className="grid size-12 place-items-center rounded-full bg-white/10">
                <FileLock2 aria-hidden className="size-6" />
              </span>
              <h2 id="security-title" className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
                Employee data is personal. We treat it that way.
              </h2>
              <p className="text-brand-100 mt-4 text-lg">
                Privacy isn&apos;t a setting you have to remember. It&apos;s how HRIS is built — and it&apos;s covered
                by automated security tests.
              </p>
            </div>
            <ul className="grid gap-5 sm:grid-cols-2">
              {SECURITY.map(({ icon: Icon, title, body }) => (
                <li key={title} className="rounded-xl border border-white/10 bg-white/[0.04] p-6">
                  <Icon aria-hidden className="text-accent-500 size-6" />
                  <h3 className="mt-4 font-medium">{title}</h3>
                  <p className="text-brand-100 mt-2 text-sm">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Final call to action */}
        <section aria-labelledby="cta-title" className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <div className="bg-accent-100 relative overflow-hidden rounded-2xl px-6 py-14 text-center sm:px-12">
            <div aria-hidden className="bg-accent-300/40 absolute -top-16 -left-16 size-56 rounded-full" />
            <div aria-hidden className="bg-accent-300/30 absolute -right-10 -bottom-20 size-64 rounded-full" />
            <div className="relative">
              <h2 id="cta-title" className="text-ink text-3xl font-bold tracking-tight sm:text-4xl">
                Give your people a better HR experience.
              </h2>
              <p className="text-ink-muted mx-auto mt-4 max-w-xl text-lg">
                Create your account and set up your organization today. You can stop and come back at any step.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/sign-up" className={buttonClasses("primary", "lg", "h-12 px-8")}>
                  Get started
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
                <Link href="/sign-in" className={buttonClasses("secondary", "lg", "h-12 px-8")}>
                  Sign in
                </Link>
              </div>
            </div>
          </div>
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
