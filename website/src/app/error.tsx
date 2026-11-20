"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <p className="font-mono text-sm text-red-500">Error</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Something went wrong</h1>
        <p className="mt-3 text-muted">Try again, or go back to the home page.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90"
          >
            Try again
          </button>
          <Link href="/" className="rounded-lg border border-line px-4 py-2 text-sm font-semibold hover:bg-panel">
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
