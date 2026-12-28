"use client";

import Link from "next/link";

export default function RouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center bg-white px-6 py-20 text-center text-zinc-950 dark:bg-[#080808] dark:text-[#f5f5f5]">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[#03bf93]">
        Unexpected Error
      </p>
      <h1 className="mt-4 text-3xl font-extrabold uppercase tracking-[-0.03em] sm:text-4xl">
        Something went wrong
      </h1>
      <p className="mt-3 max-w-md text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-sm">
        We couldn&apos;t load this page cleanly. Try again or return to the storefront.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="cursor-pointer rounded-full bg-[#03bf93] px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#051410] transition-opacity hover:opacity-90"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="rounded-full border border-zinc-300 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-900 transition-colors hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-100 dark:hover:border-zinc-500"
        >
          Back Home
        </Link>
      </div>
    </section>
  );
}
