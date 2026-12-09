import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export type Step = { label: string; href?: string };

/**
 * Progress indicator for multi-step flows (organization setup, onboarding).
 * Completed steps are links so people can go back; future steps are not.
 */
export function Stepper({ steps, current }: { steps: Step[]; current: number }) {
  return (
    <nav aria-label="Progress">
      <ol className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-0">
        {steps.map((step, i) => {
          const n = i + 1;
          const state = n < current ? "complete" : n === current ? "current" : "upcoming";
          const marker = (
            <span
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold",
                state === "complete" && "bg-brand-600 text-ink-inverse",
                state === "current" && "border-brand-600 bg-surface text-brand-700 border-2",
                state === "upcoming" && "border-line-strong bg-surface text-ink-subtle border",
              )}
            >
              {state === "complete" ? <Check aria-hidden className="size-4" /> : n}
            </span>
          );
          const text = (
            <span className={cn("text-sm font-medium", state === "upcoming" ? "text-ink-subtle" : "text-ink")}>
              {step.label}
              <span className="sr-only">
                {state === "complete" ? " (completed)" : state === "current" ? " (current step)" : ""}
              </span>
            </span>
          );
          return (
            <li
              key={step.label}
              className="flex items-center sm:flex-1"
              aria-current={state === "current" ? "step" : undefined}
            >
              {state === "complete" && step.href ? (
                <Link href={step.href} className="flex items-center gap-3 rounded-md hover:underline">
                  {marker}
                  {text}
                </Link>
              ) : (
                <div className="flex items-center gap-3">
                  {marker}
                  {text}
                </div>
              )}
              {n < steps.length && <span aria-hidden className="bg-line-strong mx-4 hidden h-px flex-1 sm:block" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
