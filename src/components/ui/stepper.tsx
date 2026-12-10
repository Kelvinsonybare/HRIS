import Link from "next/link";
import { Check } from "lucide-react";
import { Fragment } from "react";
import { cn } from "@/lib/cn";

export type Step = { label: string; description?: string; href?: string };
type State = "complete" | "current" | "upcoming";

/**
 * Progress indicator for multi-step flows, laid out as in the Figma setup
 * screens: markers joined by lines, title and description under each marker.
 * Completed steps link back so people can review what they entered.
 * On small screens it collapses to "Step x of n" with the current step's text.
 */
export function Stepper({ steps, current }: { steps: Step[]; current: number }) {
  const stateOf = (i: number): State => (i + 1 < current ? "complete" : i + 1 === current ? "current" : "upcoming");
  const active = steps[current - 1];

  return (
    <nav aria-label="Progress">
      {/* Small screens */}
      <div className="sm:hidden">
        <p className="text-ink-subtle text-xs font-medium">
          Step {current} of {steps.length}
        </p>
        <p className="text-ink mt-0.5 font-medium">{active?.label}</p>
        {active?.description && <p className="text-ink-subtle text-xs">{active.description}</p>}
        <div className="mt-3 flex gap-1.5" aria-hidden>
          {steps.map((s, i) => (
            <span
              key={s.label}
              className={cn("h-1 flex-1 rounded-full", stateOf(i) === "upcoming" ? "bg-line" : "bg-brand-600")}
            />
          ))}
        </div>
      </div>

      {/* Larger screens */}
      <div className="hidden sm:block">
        <div className="flex items-center" aria-hidden>
          {steps.map((s, i) => {
            const state = stateOf(i);
            return (
              <Fragment key={s.label}>
                <span
                  className={cn(
                    "text-ink-inverse grid size-7 shrink-0 place-items-center rounded-full text-sm font-medium",
                    state === "upcoming" ? "bg-disabled" : "bg-brand-600",
                  )}
                >
                  {state === "complete" ? <Check className="size-4" /> : i + 1}
                </span>
                {i < steps.length - 1 && (
                  <span className={cn("mx-2 h-px flex-1", i + 1 < current ? "bg-ink-muted" : "bg-line")} />
                )}
              </Fragment>
            );
          })}
        </div>
        <ol className="mt-3 flex justify-between gap-6">
          {steps.map((s, i) => {
            const state = stateOf(i);
            const align = i === 0 ? "text-left" : i === steps.length - 1 ? "text-right" : "text-center";
            const title = (
              <>
                <span className={cn("block font-medium", state === "upcoming" ? "text-ink-subtle" : "text-ink")}>
                  {s.label}
                </span>
                {s.description && <span className="text-ink-subtle mt-0.5 block text-xs">{s.description}</span>}
                <span className="sr-only">
                  {state === "complete" ? " (completed)" : state === "current" ? " (current step)" : " (not started)"}
                </span>
              </>
            );
            return (
              <li
                key={s.label}
                className={cn("max-w-56 flex-1", align)}
                aria-current={state === "current" ? "step" : undefined}
              >
                {state === "complete" && s.href ? (
                  <Link href={s.href} className="block rounded-sm hover:underline">
                    {title}
                  </Link>
                ) : (
                  title
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
