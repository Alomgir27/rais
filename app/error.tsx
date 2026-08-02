"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-rais flex min-h-[70vh] flex-col items-center justify-center gap-6 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="text-4xl">We hit a snag</h1>
      <p className="max-w-md text-stone">
        Please try again. If the problem continues, come back in a moment.
      </p>
      <Button size="lg" onClick={reset}>
        Try Again
      </Button>
    </div>
  );
}
