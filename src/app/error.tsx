"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

// A full reload recovers from errors that a re-render can't, such as a page
// left open while a new version of the site was deployed.
export default function ErrorPage({ error }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Hook for production error monitoring (DECISIONS.md D-11).
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-ink text-xl font-bold">Something went wrong on our side</h1>
        <p className="text-ink-muted mt-2 text-sm">
          Your saved work is safe. Try again, and if it keeps happening, contact your HR administrator.
        </p>
        {error.digest && <p className="text-ink-subtle mt-2 font-mono text-xs">Reference: {error.digest}</p>}
        <Button className="mt-6" onClick={() => window.location.reload()}>
          Try again
        </Button>
      </div>
    </main>
  );
}
