import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/** The h1 and intro shared by every sign-in screen. */
export function AuthHeading({
  title,
  children,
  icon: Icon,
}: {
  title: string;
  children?: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className="mb-8">
      {Icon && (
        <span className="bg-accent-100 text-accent-700 mb-6 grid size-14 place-items-center rounded-full">
          <Icon aria-hidden className="size-7" />
        </span>
      )}
      <h1 className="font-display text-brand-600 text-[2.6rem] leading-[0.95] uppercase sm:text-5xl">{title}</h1>
      {children && <div className="text-ink-muted mt-3 text-base">{children}</div>}
    </div>
  );
}

/** Footer line under a form, e.g. "New to HRIS? Create an account". */
export function AuthFooter({ children }: { children: ReactNode }) {
  return <p className="text-ink-muted border-line mt-8 border-t pt-6 text-center text-sm">{children}</p>;
}

export const authLinkClass = "text-accent-700 font-medium underline-offset-4 hover:underline";
