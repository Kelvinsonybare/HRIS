import type { ReactNode } from "react";
import { Stepper } from "@/components/ui/stepper";
import { SETUP_STEPS, stepperItems } from "@/lib/setup/steps";

/** Page chrome shared by the three setup steps: title, progress and the step's card. */
export function SetupFrame({
  organizationName,
  current,
  reached,
  completed,
  children,
}: {
  organizationName: string;
  current: number;
  reached: number;
  completed: boolean;
  children: ReactNode;
}) {
  const step = SETUP_STEPS[current - 1];
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6">
        <p className="text-ink-subtle text-sm">{completed ? "Organization settings" : "Set up your organization"}</p>
        <h1 className="text-ink mt-1 text-2xl font-bold">{organizationName}</h1>
      </div>
      <div className="border-line bg-surface shadow-card mb-6 rounded-lg border px-5 py-5 sm:px-6">
        <Stepper steps={stepperItems(completed ? 3 : reached)} current={current} />
      </div>
      <section aria-labelledby="step-title" className="border-line bg-surface shadow-card rounded-lg border">
        <header className="border-line border-b px-5 py-4 sm:px-6">
          <h2 id="step-title" className="text-ink text-lg font-semibold">
            {step.label}
          </h2>
          <p className="text-ink-muted mt-0.5 text-sm">{step.description}</p>
        </header>
        <div className="px-5 py-6 sm:px-6">{children}</div>
      </section>
    </div>
  );
}
