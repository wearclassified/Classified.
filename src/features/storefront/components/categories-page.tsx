"use client";

import Image from "next/image";
import Link from "next/link";
import { storeCategories } from "../data/catalog";
import { getAvailableLinks, megaNavigation } from "../data/navigation";

/**
 * Card-based category and navigation directory page, serving as the dedicated
 * Category tab on mobile/responsive viewports and browsable on desktop.
 */
export function CategoriesPage() {
  return (
    <div className="store-container pb-12 pt-10 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-16">
      {/* Header */}
      <header className="mb-8 border-b border-zinc-200 pb-6 dark:border-[#1f1f1f] sm:mb-10 sm:pb-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500 dark:text-neutral-500">
          CLASSIFIED. // DIRECTORY
        </p>
        <h1 className="mt-2.5 text-2xl font-extrabold uppercase tracking-[-0.02em] text-zinc-950 dark:text-white sm:text-4xl">
          Categories
        </h1>
        <p className="mt-2 max-w-xl text-xs leading-relaxed text-zinc-600 dark:text-neutral-400 sm:text-sm">
          Explore core silhouettes, seasonal editions, and underground culture.
        </p>
      </header>

      {/* Core Shop Collections (Card Grid) */}
      <section aria-labelledby="categories-collections-heading">
        <div className="mb-4 flex items-center justify-between sm:mb-5">
          <h2
            id="categories-collections-heading"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500 dark:text-neutral-400"
          >
            Shop by Category
          </h2>
          <Link
            href="/shop/"
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#03bf93] transition-opacity hover:opacity-80"
          >
            Shop All →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {storeCategories.map((category) => (
            <Link
              key={category.id}
              href={`/collections/${category.id}/`}
              className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors hover:border-[#03bf93] dark:border-[#222222] dark:bg-[#111111] dark:hover:border-[#03bf93]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-zinc-100 dark:bg-[#161616]">
                <Image
                  src={category.image}
                  alt={category.imageAlt}
                  fill
                  loading="lazy"
                  decoding="async"
                  unoptimized
                  sizes="(max-width: 639px) 46vw, (max-width: 1023px) 45vw, 24vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-[0.06em] text-zinc-950 dark:text-white sm:text-sm">
                    {category.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-zinc-600 dark:text-neutral-400">
                    {category.description}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#03bf93]">
                  Explore →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Mega Menu Sections (Card Grid) */}
      <section aria-labelledby="categories-sections-heading" className="mt-10 sm:mt-14 lg:mt-16">
        <div className="mb-4 flex items-center justify-between sm:mb-5">
          <h2
            id="categories-sections-heading"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500 dark:text-neutral-400"
          >
            Explore Classified.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {megaNavigation.map((item) => {
            const links = item.columns.flatMap((col) => getAvailableLinks(col.links));
            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-[#222222] dark:bg-[#111111]"
              >
                <Link
                  href={item.href}
                  className="group relative block aspect-[16/10] w-full overflow-hidden bg-zinc-900"
                >
                  <Image
                    src={item.featuredImage}
                    alt={item.featuredImageAlt}
                    fill
                    loading="lazy"
                    decoding="async"
                    unoptimized
                    sizes="(max-width: 639px) 94vw, (max-width: 1023px) 46vw, 31vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#03bf93]">
                      {item.indexLabel}
                    </span>
                    <h3 className="mt-1 text-lg font-extrabold uppercase tracking-[-0.01em] text-white">
                      {item.label}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-zinc-300">{item.subtitle}</p>
                  </div>
                </Link>

                {links.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 p-3.5 sm:p-4">
                    {links.map((link) => (
                      <Link
                        key={link.label}
                        href={link.href}
                        className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-800 transition-colors hover:border-[#03bf93] hover:text-[#03bf93] dark:border-[#262626] dark:bg-[#171717] dark:text-zinc-200 dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
