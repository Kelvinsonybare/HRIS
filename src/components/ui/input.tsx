import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-md border border-line-strong bg-surface px-3 text-sm text-ink placeholder:text-ink-subtle " +
  "transition-colors hover:border-ink-subtle focus-visible:border-brand-500 focus-visible:outline-2 " +
  "focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-subtle " +
  "aria-invalid:border-danger aria-invalid:focus-visible:outline-danger";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, ...props },
  ref,
) {
  return <input ref={ref} className={cn(control, "h-10", className)} {...props} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className, rows = 4, ...props },
  ref,
) {
  return <textarea ref={ref} rows={rows} className={cn(control, "py-2", className)} {...props} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select(
  { className, children, ...props },
  ref,
) {
  return (
    <select ref={ref} className={cn(control, "h-10 pr-8", className)} {...props}>
      {children}
    </select>
  );
});

export const Checkbox = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label: string }>(
  function Checkbox({ className, label, id, ...props }, ref) {
    return (
      <label htmlFor={id} className={cn("text-ink inline-flex cursor-pointer items-start gap-2 text-sm", className)}>
        <input
          ref={ref}
          id={id}
          type="checkbox"
          className="border-line-strong accent-brand-600 mt-0.5 size-4 rounded"
          {...props}
        />
        <span>{label}</span>
      </label>
    );
  },
);
