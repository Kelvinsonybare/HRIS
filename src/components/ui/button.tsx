import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";
/** "pill" is the softer public-page style (landing and sign-in screens): fully round, sentence case. */
type Shape = "default" | "pill";

const variants: Record<Variant, string> = {
  primary: "bg-brand-600 text-ink-inverse hover:bg-brand-700 active:bg-brand-800",
  secondary: "border border-line-strong bg-surface text-ink hover:bg-surface-muted",
  ghost: "text-ink-muted hover:bg-surface-muted hover:text-ink",
  danger: "bg-danger text-ink-inverse hover:brightness-95",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-10 px-5 text-sm gap-2",
  lg: "h-11 px-8 text-sm gap-2",
};

const shapes: Record<Shape, string> = {
  default: "rounded-md tracking-wide uppercase",
  pill: "rounded-full",
};

const pillSizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm gap-1.5",
  md: "h-11 px-6 text-[0.95rem] gap-2",
  lg: "h-13 px-7 text-base gap-2",
};

export const buttonClasses = (
  variant: Variant = "primary",
  size: Size = "md",
  className?: string,
  shape: Shape = "default",
) =>
  cn(
    "inline-flex select-none items-center justify-center font-medium transition-colors",
    shapes[shape],
    "disabled:cursor-not-allowed disabled:opacity-50",
    variants[variant],
    shape === "pill" ? pillSizes[size] : sizes[size],
    className,
  );

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  shape?: Shape;
  /** Shows a spinner, disables the button and announces the busy state. */
  loading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    shape = "default",
    loading = false,
    disabled,
    className,
    children,
    type = "button",
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses(variant, size, className, shape)}
      {...props}
    >
      {loading && <Loader2 aria-hidden className="size-4 animate-spin" />}
      {children}
    </button>
  );
});
