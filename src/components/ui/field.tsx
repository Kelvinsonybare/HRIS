"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type FieldControlProps = {
  id: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  required?: boolean;
};

type FieldProps = {
  label: string;
  /** Plain-language help shown under the control. */
  hint?: string;
  /** Field-level error message; also sets aria-invalid on the control. */
  error?: string;
  required?: boolean;
  className?: string;
  children: (control: FieldControlProps) => ReactNode;
};

/**
 * Outlined field with the label sitting on the top border, as in the Figma
 * setup screens. The label is a real <label>, wired to the control together
 * with hint and error via id / aria-describedby / aria-invalid.
 */
export function Field({ label, hint, error, required, className, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className="group relative pt-2">
        {children({ id, required, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
        <label
          htmlFor={id}
          className={cn(
            "bg-surface pointer-events-none absolute top-0 left-2.5 max-w-[calc(100%-1.25rem)] truncate px-1 text-xs leading-4",
            error ? "text-danger" : "text-ink-subtle group-focus-within:text-accent-700",
          )}
        >
          {label}
          {required && (
            <span className="text-danger ml-0.5" aria-hidden>
              *
            </span>
          )}
        </label>
      </div>
      {hint && !error && (
        <p id={hintId} className="text-ink-subtle px-3 text-xs">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-danger px-3 text-xs font-medium" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
