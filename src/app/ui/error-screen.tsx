"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorScreen({
  error,
  reset,
  title,
  message,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  title: string;
  message: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="wrap flex min-h-[70dvh] flex-col items-start justify-center py-16">
      <h1 className="display max-w-[14ch] text-[clamp(2.75rem,7vw,5rem)]">
        {title}
      </h1>
      <p className="mt-5 max-w-[48ch] text-xl leading-snug text-ink-muted">
        {message}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">
          Try again
        </button>
        <Link href="/" className="btn">
          Go to the home page
        </Link>
      </div>
    </div>
  );
}
