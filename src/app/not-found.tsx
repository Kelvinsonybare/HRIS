import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-ink text-xl font-bold">We couldn&apos;t find that page</h1>
        <p className="text-ink-muted mt-2 text-sm">It may have moved, or you may not have access to it.</p>
        <Link href="/" className={buttonClasses("primary", "md", "mt-6")}>
          Go to home
        </Link>
      </div>
    </main>
  );
}
