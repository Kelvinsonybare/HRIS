import { Check, Lock, ShieldCheck } from "lucide-react";
import { Stepper } from "@/components/ui/stepper";
import { Tag } from "@/components/ui/tag";

/**
 * Hero illustration built from the app's real components, showing the
 * organization setup step from the Figma design. Decorative and inert:
 * screen readers get a one-line description instead.
 */
export function ProductPreview() {
  return (
    <figure className="relative mx-auto w-full max-w-xl">
      <figcaption className="sr-only">
        Preview of the organization setup screen: step 2 of 3, Organization Information.
      </figcaption>
      <div
        aria-hidden
        inert
        className="animate-rise bg-surface shadow-overlay rounded-xl border border-white/10 p-5 text-left [animation-delay:150ms] sm:p-7"
      >
        <div className="mb-5 flex items-center gap-1.5">
          <span className="bg-line size-2.5 rounded-full" />
          <span className="bg-line size-2.5 rounded-full" />
          <span className="bg-line size-2.5 rounded-full" />
        </div>
        <Stepper
          current={2}
          steps={[
            { label: "Account", description: "Your standards" },
            { label: "Organization", description: "Get up and running" },
            { label: "Structure", description: "Entities & departments" },
          ]}
        />
        <p className="text-ink mt-6 mb-4 text-lg font-medium">Organization Information</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <PreviewField label="Company type" value="Private limited company" focused />
          <PreviewField label="Company email" value="people@yourcompany.com" />
          <div className="sm:col-span-2">
            <div className="border-line-strong relative rounded-md border p-3 pt-4">
              <span className="bg-surface text-ink-subtle absolute -top-2 left-2.5 px-1 text-xs">Branch addresses</span>
              <div className="flex flex-wrap gap-2">
                <Tag label="Head office" />
                <Tag label="Branch 2" />
                <Tag label="Branch 3" />
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <span className="bg-brand-600 text-ink-inverse inline-flex h-10 items-center rounded-md px-6 text-sm font-medium tracking-wide uppercase">
            Save &amp; continue
          </span>
        </div>
      </div>

      {/* Floating notes — each one describes something the product actually does */}
      <div
        aria-hidden
        className="animate-rise bg-surface shadow-overlay absolute -top-5 -left-3 hidden rounded-lg px-3.5 py-2.5 [animation-delay:450ms] sm:block"
      >
        <span className="animate-float text-ink flex items-center gap-2 text-sm font-medium">
          <span className="bg-success-soft text-success grid size-6 place-items-center rounded-full">
            <Check className="size-3.5" />
          </span>
          Progress saved
        </span>
      </div>
      <div
        aria-hidden
        className="animate-rise bg-surface shadow-overlay absolute -right-3 -bottom-6 hidden rounded-lg px-3.5 py-2.5 [animation-delay:650ms] sm:block"
      >
        <span className="animate-float text-ink flex items-center gap-2 text-sm font-medium [animation-delay:1.5s]">
          <span className="bg-accent-100 text-accent-700 grid size-6 place-items-center rounded-full">
            <Lock className="size-3.5" />
          </span>
          Salaries: HR Admin only
        </span>
      </div>
      <div
        aria-hidden
        className="animate-rise bg-accent-700 text-ink-inverse shadow-overlay absolute top-1/2 -right-6 hidden rounded-full p-2.5 [animation-delay:800ms] lg:block"
      >
        <ShieldCheck className="size-5" />
      </div>
    </figure>
  );
}

function PreviewField({ label, value, focused }: { label: string; value: string; focused?: boolean }) {
  return (
    <div
      className={
        "text-ink relative rounded-md border px-3 pt-3.5 pb-2.5 text-sm " +
        (focused ? "border-focus ring-focus ring-1" : "border-line-strong")
      }
    >
      <span
        className={
          "bg-surface absolute -top-2 left-2.5 px-1 text-xs " + (focused ? "text-accent-700" : "text-ink-subtle")
        }
      >
        {label}
      </span>
      {value}
    </div>
  );
}
