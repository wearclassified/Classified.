"use client";

import Image from "next/image";
import Link from "next/link";
import { directoryCategories, type DirectoryCategory } from "../data/category-directory";

type DirectoryGridItem = {
  id: string;
  name: string;
  href: string;
  image: string;
  imageAlt: string;
  imageClassName?: string;
  description: string;
  meta?: string;
};

function DirectoryGrid({
  eyebrow,
  title,
  subtitle,
  sectionLabel,
  rightLink,
  backLink,
  items,
  singleRow = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
  sectionLabel: string;
  rightLink?: { href: string; label: string };
  backLink?: { href: string; label: string };
  items: DirectoryGridItem[];
  singleRow?: boolean;
}) {
  const gridClass = singleRow
    ? "grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5 lg:grid-cols-8 lg:gap-2.5 xl:gap-3"
    : items.length >= 5
      ? "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5"
      : "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4";
  const imageSizes = singleRow
    ? "(max-width: 639px) 46vw, (max-width: 1023px) 23vw, 12vw"
    : "(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 22vw";

  return (
    <div className="store-container pb-10 pt-5 sm:pb-12 sm:pt-7 lg:pb-14 lg:pt-9">
      {/* Header */}
      <header
        className={`border-b border-zinc-200 dark:border-[#1f1f1f] ${
          !backLink && singleRow
            ? "mb-4 flex items-baseline justify-between gap-4 pb-3 sm:mb-5 sm:pb-3.5"
            : "mb-5 pb-5 sm:mb-7 sm:pb-7"
        }`}
      >
        {backLink ? (
          <>
            <nav
              aria-label="Breadcrumb"
              className="mb-2 flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em]"
            >
              <Link
                href={backLink.href}
                className="group -ml-2 inline-flex min-h-9 items-center gap-1.5 rounded-full px-2 py-1.5 font-semibold text-zinc-800 transition-colors hover:bg-zinc-200/70 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-200 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:ring-[#03bf93]"
              >
                <span
                  aria-hidden="true"
                  className="text-[#027559] transition-transform duration-200 ease-out group-hover:-translate-x-0.5 motion-reduce:transition-none dark:text-[#03bf93]"
                >
                  ←
                </span>
                <span>{backLink.label}</span>
              </Link>
              <span aria-hidden="true" className="text-zinc-400 dark:text-neutral-600">
                /
              </span>
              <span aria-current="page" className="text-zinc-600 dark:text-neutral-400">
                {title}
              </span>
            </nav>
            <h1 className="text-2xl font-extrabold uppercase tracking-[-0.02em] text-zinc-950 dark:text-white sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-zinc-600 dark:text-neutral-400 sm:text-sm">
              {subtitle}
            </p>
          </>
        ) : singleRow ? (
          <>
            <div className="flex items-baseline gap-3">
              <h1 className="text-lg font-extrabold uppercase tracking-[-0.02em] text-zinc-950 dark:text-white sm:text-xl lg:text-2xl">
                {title}
              </h1>
              <span className="hidden font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-400 tabular-nums dark:text-neutral-500 sm:inline">
                {items.length}
              </span>
            </div>
            {rightLink ? (
              <Link
                href={rightLink.href}
                className="group/all inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#027559] transition-opacity hover:opacity-80 dark:text-[#03bf93]"
              >
                <span>{rightLink.label.replace(/\s*→$/, "")}</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-200 ease-out group-hover/all:translate-x-0.5 motion-reduce:transition-none"
                >
                  →
                </span>
              </Link>
            ) : null}
          </>
        ) : (
          <>
            {eyebrow ? (
              <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#027559] dark:text-[#03bf93]">
                {eyebrow}
              </p>
            ) : null}
            <h1 className="text-2xl font-extrabold uppercase tracking-[-0.02em] text-zinc-950 dark:text-white sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-zinc-600 dark:text-neutral-400 sm:text-sm">
              {subtitle}
            </p>
          </>
        )}
      </header>

      {/* Compact Directory Grid */}
      <section aria-labelledby={!backLink && singleRow ? undefined : "categories-collections-heading"} aria-label={!backLink && singleRow ? sectionLabel : undefined}>
        {!backLink && singleRow ? null : (
          <div className="mb-4 flex items-center justify-between gap-4 sm:mb-5">
            <h2
              id="categories-collections-heading"
              className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.22em] text-zinc-600 dark:text-neutral-400"
            >
              {sectionLabel}
            </h2>
            {rightLink ? (
              <Link
                href={rightLink.href}
                className="group/all inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#027559] transition-opacity hover:opacity-80 dark:text-[#03bf93]"
              >
                <span>{rightLink.label.replace(/\s*→$/, "")}</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-200 ease-out group-hover/all:translate-x-0.5 motion-reduce:transition-none"
                >
                  →
                </span>
              </Link>
            ) : null}
          </div>
        )}

        <div className={`${gridClass} group/row`}>
          {items.map((item, idx) => {
            const hasHoverScale = item.imageClassName?.includes("group-hover:scale-");
            const imgHoverClass = item.imageClassName
              ? hasHoverScale
                ? item.imageClassName
                : `${item.imageClassName} group-hover:scale-[1.045]`
              : "object-center group-hover:scale-[1.045]";
            const indexLabel = String(idx + 1).padStart(2, "0");

            return (
              <Link
                key={item.id}
                href={item.href}
                className="group relative block aspect-[2/3] w-full overflow-hidden rounded-xl border border-zinc-200/90 bg-[#141414] transition-[opacity,border-color,box-shadow] duration-300 ease-out hover:border-[#027559]/75 hover:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] group-hover/row:opacity-75 hover:!opacity-100 motion-reduce:transition-none dark:border-[#242424] dark:hover:border-[#03bf93]/75 dark:hover:shadow-[0_16px_38px_-14px_rgba(0,0,0,0.75)] dark:focus-visible:ring-[#03bf93]"
              >
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  loading="lazy"
                  decoding="async"
                  unoptimized
                  sizes={imageSizes}
                  className={`object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${imgHoverClass}`}
                />
                {/* Unified editorial bottom scrim so mixed light/dark photography locks to one baseline */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/30 via-40% to-transparent"
                />
                {/* Subtle inner edge for light studio frames */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-black/5 dark:ring-white/10"
                />

                <div
                  className={`absolute inset-x-0 bottom-0 flex flex-col justify-end ${
                    singleRow ? "p-3 xl:p-3.5" : "p-3.5 sm:p-4"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="font-mono text-[8.5px] font-semibold tracking-[0.2em] !text-[#03bf93] tabular-nums xl:text-[9px]">
                      {indexLabel}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-[11px] leading-none !text-[#03bf93] opacity-0 -translate-x-1 transition-[opacity,transform] duration-250 ease-out group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none"
                    >
                      →
                    </span>
                  </div>
                  <h3
                    className={`truncate font-extrabold uppercase leading-tight !text-white ${
                      singleRow
                        ? "text-[11px] tracking-[0.055em] xl:text-[12px]"
                        : "text-xs tracking-[0.06em] sm:text-sm"
                    }`}
                  >
                    {item.name}
                  </h3>
                  <p
                    className={`mt-0.5 truncate font-mono uppercase tracking-[0.12em] !text-white/75 ${
                      singleRow ? "text-[8px] xl:text-[8.5px]" : "text-[9px] sm:text-[9.5px]"
                    }`}
                  >
                    {item.meta ?? item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/**
 * Main category directory page serving all 8 top-level categories.
 */
export function CategoriesPage() {
  return (
    <DirectoryGrid
      eyebrow="Directory"
      title="Categories"
      subtitle="Explore core silhouettes, seasonal editions, and underground culture."
      sectionLabel="Shop by Category"
      rightLink={{ href: "/shop/", label: "Shop All →" }}
      singleRow
      items={directoryCategories.map((category) => ({
        id: category.id,
        name: category.name,
        href: `/categories/${category.id}/`,
        image: category.image,
        imageAlt: category.imageAlt,
        imageClassName: category.imageClassName,
        description: category.description,
        meta: `${category.subcategories.length} ${category.subcategories.length === 1 ? "Style" : "Styles"}`,
      }))}
    />
  );
}

/**
 * Subcategory directory page reusing the exact compact card grid of /categories/.
 */
export function CategorySubcategoriesPage({ category }: { category: DirectoryCategory }) {
  return (
    <DirectoryGrid
      backLink={{ href: "/categories/", label: "Categories" }}
      title={category.name}
      subtitle={category.description}
      sectionLabel={`${category.subcategories.length} Subcategories`}
      rightLink={{ href: "/shop/#all-products", label: "Shop All →" }}
      items={category.subcategories}
    />
  );
}
