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
  /** Plain-language help shown under the label. */
  hint?: string;
  /** Field-level error message; also sets aria-invalid on the control. */
  error?: string;
  required?: boolean;
  className?: string;
  children: (control: FieldControlProps) => ReactNode;
};

/**
 * Accessible form field: label, required indicator, hint and error wired to
 * the control via id / aria-describedby / aria-invalid.
 */
export function Field({ label, hint, error, required, className, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-ink text-sm font-medium">
        {label}
        {required ? (
          <span className="text-danger ml-0.5" aria-hidden>
            *
          </span>
        ) : (
          <span className="text-ink-subtle ml-1.5 text-xs font-normal">(optional)</span>
        )}
      </label>
      {hint && (
        <p id={hintId} className="text-ink-subtle text-xs">
          {hint}
        </p>
      )}
      {children({ id, required, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {error && (
        <p id={errorId} className="text-danger text-xs font-medium" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
