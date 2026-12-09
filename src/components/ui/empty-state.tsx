import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Explains what is missing and what to do next (brief §12B). */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="bg-brand-50 text-brand-600 mb-4 grid size-12 place-items-center rounded-full">
        <Icon aria-hidden className="size-6" />
      </span>
      <h3 className="text-ink text-base font-semibold">{title}</h3>
      <p className="text-ink-muted mt-1 max-w-sm text-sm">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
