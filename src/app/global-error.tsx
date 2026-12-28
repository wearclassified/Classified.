"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body className="flex min-h-dvh flex-col items-center justify-center bg-[#080808] px-6 py-20 text-center text-[#f5f5f5] antialiased">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[#03bf93]">
          Classified.
        </p>
        <h1 className="mt-4 text-3xl font-extrabold uppercase tracking-[-0.03em] sm:text-4xl">
          Something went wrong
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-400">
          A critical error interrupted the storefront. Please try reloading.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-8 cursor-pointer rounded-full bg-[#03bf93] px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#051410] transition-opacity hover:opacity-90"
        >
          Reload Storefront
        </button>
      </body>
    </html>
  );
}
