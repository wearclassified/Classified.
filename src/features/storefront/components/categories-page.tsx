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
};

function DirectoryGrid({
  eyebrow,
  title,
  subtitle,
  sectionLabel,
  rightLink,
  backLink,
  items,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
  sectionLabel: string;
  rightLink?: { href: string; label: string };
  backLink?: { href: string; label: string };
  items: DirectoryGridItem[];
}) {
  return (
    <div className="store-container mx-auto max-w-5xl pb-12 pt-7 sm:pb-16 sm:pt-10 lg:pb-20 lg:pt-14">
      {/* Header */}
      <header className="mb-6 border-b border-zinc-200 pb-5 dark:border-[#1f1f1f] sm:mb-8 sm:pb-7">
        {backLink ? (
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
        ) : eyebrow ? (
          <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500 dark:text-neutral-500">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-2xl font-extrabold uppercase tracking-[-0.02em] text-zinc-950 dark:text-white sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-xl text-xs leading-relaxed text-zinc-600 dark:text-neutral-400 sm:text-sm">
          {subtitle}
        </p>
      </header>

      {/* Compact Directory Grid */}
      <section aria-labelledby="categories-collections-heading">
        <div className="mb-4 flex items-center justify-between sm:mb-5">
          <h2
            id="categories-collections-heading"
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500 dark:text-neutral-400"
          >
            {sectionLabel}
          </h2>
          {rightLink ? (
            <Link
              href={rightLink.href}
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#027559] transition-opacity hover:opacity-80 dark:text-[#03bf93]"
            >
              {rightLink.label}
            </Link>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {items.map((item) => {
            const hasHoverScale = item.imageClassName?.includes("group-hover:scale-");
            const imgHoverClass = item.imageClassName
              ? hasHoverScale
                ? item.imageClassName
                : `${item.imageClassName} group-hover:scale-[1.045]`
              : "object-center group-hover:scale-[1.045]";

            return (
              <Link
                key={item.id}
                href={item.href}
                className="card-green-hover group flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white transition-colors duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] motion-reduce:transition-none dark:border-[#222222] dark:bg-[#111111] dark:focus-visible:ring-[#03bf93]"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-zinc-100 dark:bg-[#161616]">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    loading="lazy"
                    decoding="async"
                    unoptimized
                    sizes="(max-width: 639px) 46vw, (max-width: 1023px) 44vw, 240px"
                    className={`object-cover transition-transform duration-500 ease-out motion-reduce:transition-none ${imgHoverClass}`}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"
                  />
                </div>

                <div className="p-2.5 sm:p-3">
                  <h3 className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-zinc-950 dark:text-white sm:text-xs">
                    {item.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[10.5px] leading-snug text-zinc-600 dark:text-neutral-400">
                    {item.description}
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
      eyebrow="CLASSIFIED. // DIRECTORY"
      title="Categories"
      subtitle="Explore core silhouettes, seasonal editions, and underground culture."
      sectionLabel="Shop by Category"
      rightLink={{ href: "/shop/", label: "Shop All →" }}
      items={directoryCategories.map((category) => ({
        id: category.id,
        name: category.name,
        href: `/categories/${category.id}/`,
        image: category.image,
        imageAlt: category.imageAlt,
        imageClassName: category.imageClassName,
        description: category.description,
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
