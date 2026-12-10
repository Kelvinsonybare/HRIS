import { BrandMark } from "@/components/shell/brand-mark";

/**
 * Layout for sign-in, sign-up and password screens. The Figma "Sign In" frame
 * could not be inspected yet (DECISIONS.md D-04/D-21); this follows the setup
 * screens' tokens and should be compared with that frame when available.
 */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(28rem,36rem)]">
      <aside className="bg-brand-600 text-ink-inverse relative hidden overflow-hidden p-12 lg:flex lg:flex-col lg:justify-between">
        <BrandMark inverse />
        <div className="max-w-md">
          <p className="text-3xl leading-tight font-medium">
            One dependable place for your people&apos;s records and everyday HR work.
          </p>
          <p className="text-brand-100 mt-4">
            Set up your organization, onboard employees and manage leave, training and documents — with access limited
            to the people who need it.
          </p>
        </div>
        <div
          aria-hidden
          className="bg-accent-500/15 pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full"
        />
      </aside>
      <main className="flex flex-col px-5 py-8 sm:px-10">
        <div className="lg:hidden">
          <BrandMark />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">{children}</div>
      </main>
    </div>
  );
}
