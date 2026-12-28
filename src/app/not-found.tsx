import Link from "next/link";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export default function NotFound() {
  return (
    <StorefrontPageShell>
      <section className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-6 py-20 text-center">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[#03bf93]">
          Error 404
        </p>
        <h1 className="mt-4 text-3xl font-extrabold uppercase tracking-[-0.03em] text-zinc-950 dark:text-white sm:text-5xl">
          Page Not Found
        </h1>
        <p className="mt-3 max-w-md text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-sm">
          This piece or route isn&apos;t in the archive. Explore the current drop or head back home.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/shop/"
            className="rounded-full bg-[#03bf93] px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#051410] transition-opacity hover:opacity-90"
          >
            Shop All
          </Link>
          <Link
            href="/"
            className="rounded-full border border-zinc-300 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-900 transition-colors hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-100 dark:hover:border-zinc-500"
          >
            Back Home
          </Link>
        </div>
      </section>
    </StorefrontPageShell>
  );
}
