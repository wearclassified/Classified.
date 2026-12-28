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
  shopAllCard,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
  sectionLabel: string;
  rightLink?: { href: string; label: string };
  backLink?: { href: string; label: string };
  items: DirectoryGridItem[];
  singleRow?: boolean;
  shopAllCard?: { href: string; meta: string };
}) {
  const gridClass = singleRow
    ? shopAllCard
      ? "grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5 lg:grid-cols-5 lg:gap-4"
      : "grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5 lg:gap-4"
    : items.length >= 5
      ? "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5"
      : "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4";
  const imageSizes = singleRow
    ? "(max-width: 639px) 46vw, (max-width: 1023px) 23vw, 19vw"
    : "(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 22vw";
  const isGallerySpread = !backLink && singleRow;
  const maxWidthClass = shopAllCard
    ? "w-full lg:mx-auto lg:max-w-[min(100%,calc((100dvh-212px)*1.667))]"
    : "w-full lg:mx-auto lg:max-w-[min(100%,calc((100dvh-212px)*1.333))]";

  return (
    <div
      className={
        isGallerySpread
          ? "store-container pb-10 pt-5 sm:pb-12 sm:pt-7 lg:flex lg:min-h-[calc(100dvh-106px)] lg:flex-col lg:justify-center lg:py-5"
          : "store-container pb-10 pt-5 sm:pb-12 sm:pt-7 lg:pb-14 lg:pt-9"
      }
    >
      <div className={isGallerySpread ? maxWidthClass : "w-full"}>
      {/* Header */}
      <header
        className={`border-b border-zinc-200 dark:border-[#1f1f1f] ${
          isGallerySpread
            ? "mb-4 flex items-baseline justify-between gap-4 pb-3 sm:mb-4 sm:pb-3"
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
            <div className="flex items-baseline gap-2.5">
              <h1 className="text-lg font-extrabold uppercase tracking-[-0.02em] text-zinc-950 dark:text-white sm:text-xl">
                {title}
              </h1>
              <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#027559] tabular-nums dark:text-[#03bf93]">
                {String(items.length).padStart(2, "0")}
              </span>
            </div>
            {rightLink && !shopAllCard ? (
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

        <div className={gridClass}>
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
                className="group relative block aspect-[2/3] w-full overflow-hidden rounded-xl border border-zinc-200/90 bg-[#141414] transition-[border-color,box-shadow] duration-300 ease-out hover:border-[#027559]/75 hover:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] motion-reduce:transition-none dark:border-[#242424] dark:hover:border-[#03bf93]/75 dark:hover:shadow-[0_16px_38px_-14px_rgba(0,0,0,0.75)] dark:focus-visible:ring-[#03bf93]"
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

                <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-3.5 sm:p-4 xl:p-5">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-[9px] font-semibold tracking-[0.2em] !text-[#03bf93] tabular-nums sm:text-[9.5px] xl:text-[10px]">
                      {indexLabel}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-xs leading-none !text-[#03bf93] opacity-60 transition-[opacity,transform] duration-250 ease-out group-hover:translate-x-0.5 group-hover:opacity-100 motion-reduce:transition-none"
                    >
                      →
                    </span>
                  </div>
                  <h3 className="truncate text-xs font-extrabold uppercase leading-tight tracking-[0.06em] !text-white sm:text-sm xl:text-base">
                    {item.name}
                  </h3>
                  <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-[0.14em] !text-white/75 sm:text-[9.5px] xl:text-[10px]">
                    {item.meta ?? item.description}
                  </p>
                </div>
              </Link>
            );
          })}

          {shopAllCard ? (
            <Link
              href={shopAllCard.href}
              className="group relative col-span-2 flex items-center justify-between overflow-hidden rounded-xl border border-[#0e3a2e] bg-[radial-gradient(ellipse_at_50%_42%,#104235_0%,#051914_50%,#020806_100%)] p-5 transition-[border-color,box-shadow] duration-300 ease-out hover:border-[#03bf93]/85 hover:shadow-[0_18px_42px_-12px_rgba(3,191,147,0.32)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#03bf93] motion-reduce:transition-none sm:col-span-4 lg:col-span-1 lg:col-start-5 lg:row-span-2 lg:row-start-1 lg:h-full lg:min-h-0 lg:flex-col lg:items-start lg:justify-between lg:p-5 xl:p-6"
            >
              {/* Subtle radial dot texture */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:radial-gradient(rgba(3,191,147,0.55)_0.75px,transparent_0.75px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_78%_68%_at_50%_44%,#000_25%,transparent_100%)]"
              />
              {/* Backlit emerald halo behind the cutout collage */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[44%] hidden h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#03bf93]/18 blur-3xl transition-opacity duration-500 ease-out group-hover:opacity-100 motion-reduce:transition-none lg:block lg:opacity-70"
              />
              {/* Hover diagonal specular sheen */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-16 -top-24 h-40 -rotate-12 bg-gradient-to-b from-transparent via-[#03bf93]/10 to-transparent opacity-0 transition-[opacity,transform] duration-500 ease-out group-hover:translate-y-10 group-hover:opacity-100 motion-reduce:transition-none"
              />
              {/* Inner hairline border */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10"
              />
              {/* Corner archival registration ticks */}
              <span aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2.5 hidden h-2.5 w-2.5 border-l border-t border-[#03bf93]/45 lg:block" />
              <span aria-hidden="true" className="pointer-events-none absolute right-2.5 top-2.5 hidden h-2.5 w-2.5 border-r border-t border-[#03bf93]/45 lg:block" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 hidden h-2.5 w-2.5 border-b border-l border-[#03bf93]/45 lg:block" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 hidden h-2.5 w-2.5 border-b border-r border-[#03bf93]/45 lg:block" />

              {/* Oversized vertical ghosted wordmark (desktop tall spine) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap text-[clamp(3.25rem,5vw,4.5rem)] font-black uppercase leading-none tracking-[-0.04em] !text-white/[0.045] [writing-mode:vertical-rl] lg:block"
              >
                CLASSIFIED.
              </span>

              {/* Top archival index bar */}
              <div className="relative z-10 flex items-center gap-2 lg:w-full lg:justify-between">
                <span className="font-mono text-[9.5px] font-semibold tracking-[0.2em] !text-[#03bf93] tabular-nums xl:text-[10px]">
                  {String(items.length + 1).padStart(2, "0")}
                </span>
                <span
                  aria-hidden="true"
                  className="hidden items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.2em] !text-white/60 lg:inline-flex"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#03bf93]" />
                  <span>Drop 01</span>
                </span>
              </div>

              {/* Tablet horizontal preview trio */}
              <div
                aria-hidden="true"
                className="pointer-events-none relative z-10 hidden items-center -space-x-4 px-2 sm:flex lg:hidden"
              >
                <div className="relative h-14 w-14 -rotate-6 transition-transform duration-300 ease-out group-hover:-translate-x-1 group-hover:-rotate-[9deg] motion-reduce:transition-none">
                  <Image
                    src="/images/menu/upperwear.webp"
                    alt=""
                    fill
                    unoptimized
                    className="object-contain brightness-125 contrast-105 drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)]"
                  />
                </div>
                <div className="relative z-10 h-16 w-16 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 motion-reduce:transition-none">
                  <Image
                    src="/images/menu/outerwear.webp"
                    alt=""
                    fill
                    unoptimized
                    className="object-contain brightness-125 contrast-105 drop-shadow-[0_8px_14px_rgba(0,0,0,0.9)]"
                  />
                </div>
                <div className="relative h-14 w-14 rotate-6 transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:rotate-[9deg] motion-reduce:transition-none">
                  <Image
                    src="/images/menu/footwear.webp"
                    alt=""
                    fill
                    unoptimized
                    className="object-contain brightness-125 contrast-105 drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)]"
                  />
                </div>
              </div>

              {/* Desktop tall archival floating garment collage */}
              <div
                aria-hidden="true"
                className="pointer-events-none relative z-10 my-3 hidden w-full flex-1 lg:block"
              >
                <div className="absolute left-[-2%] top-[2%] aspect-square w-[54%] -rotate-[7deg] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-1 group-hover:-translate-y-1.5 group-hover:-rotate-[11deg] motion-reduce:transition-none">
                  <Image
                    src="/images/menu/upperwear.webp"
                    alt=""
                    fill
                    unoptimized
                    className="object-contain opacity-90 brightness-125 contrast-105 drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)]"
                  />
                </div>
                <div className="absolute right-[-4%] top-[16%] aspect-square w-[58%] rotate-[7deg] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:rotate-[11deg] motion-reduce:transition-none">
                  <Image
                    src="/images/menu/outerwear.webp"
                    alt=""
                    fill
                    unoptimized
                    className="object-contain brightness-125 contrast-105 drop-shadow-[0_14px_22px_rgba(0,0,0,0.9)]"
                  />
                </div>
                <div className="absolute left-[14%] top-[36%] z-10 aspect-square w-[68%] -rotate-[2deg] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06] group-hover:-rotate-[5deg] motion-reduce:transition-none">
                  <Image
                    src="/images/menu/bottomwear.webp"
                    alt=""
                    fill
                    unoptimized
                    className="object-contain brightness-125 contrast-105 drop-shadow-[0_16px_26px_rgba(0,0,0,0.92)]"
                  />
                </div>
                <div className="absolute bottom-[10%] left-[-2%] aspect-square w-[46%] -rotate-[10deg] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-1 group-hover:translate-y-1 group-hover:-rotate-[14deg] motion-reduce:transition-none">
                  <Image
                    src="/images/menu/carrywear.webp"
                    alt=""
                    fill
                    unoptimized
                    className="object-contain opacity-95 brightness-125 contrast-105 drop-shadow-[0_12px_18px_rgba(0,0,0,0.88)]"
                  />
                </div>
                <div className="absolute bottom-[2%] right-[-2%] z-10 aspect-square w-[54%] rotate-[8deg] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 group-hover:translate-y-1 group-hover:rotate-[12deg] motion-reduce:transition-none">
                  <Image
                    src="/images/menu/footwear.webp"
                    alt=""
                    fill
                    unoptimized
                    className="object-contain brightness-125 contrast-105 drop-shadow-[0_14px_22px_rgba(0,0,0,0.9)]"
                  />
                </div>
              </div>

              {/* Bottom title & CTA block */}
              <div className="relative z-10 flex w-full items-center justify-between gap-3 lg:flex-col lg:items-start lg:gap-3.5">
                <span
                  aria-hidden="true"
                  className="hidden h-px w-full bg-gradient-to-r from-[#03bf93]/55 via-white/15 to-transparent lg:block"
                />
                <div className="min-w-0">
                  <h3 className="text-base font-extrabold uppercase leading-[0.94] tracking-[0.02em] !text-white sm:text-lg lg:text-[2rem] xl:text-[2.35rem]">
                    <span className="lg:block">Shop </span>
                    <span className="lg:block">
                      All<span className="!text-[#03bf93]">.</span>
                    </span>
                  </h3>
                  <p className="mt-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] !text-white/70 xl:text-[10px]">
                    {shopAllCard.meta}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3 lg:w-full lg:justify-between">
                  <span
                    aria-hidden="true"
                    className="hidden font-mono text-[9px] font-semibold uppercase tracking-[0.2em] !text-[#03bf93] transition-opacity duration-200 group-hover:opacity-100 lg:inline lg:opacity-80"
                  >
                    Explore Archive
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#03bf93]/45 bg-[#03bf93]/12 text-base leading-none !text-[#03bf93] transition-[transform,background-color,color] duration-300 ease-out group-hover:translate-x-1 group-hover:bg-[#03bf93] group-hover:!text-[#041410] motion-reduce:transition-none lg:h-10 lg:w-10"
                  >
                    →
                  </span>
                </div>
              </div>
            </Link>
          ) : null}
        </div>
      </section>
      </div>
    </div>
  );
}

/**
 * Main category directory page serving all 8 top-level categories.
 */
export function CategoriesPage() {
  const totalStyles = directoryCategories.reduce(
    (sum, category) => sum + category.subcategories.length,
    0,
  );
  return (
    <DirectoryGrid
      eyebrow="Directory"
      title="Categories"
      subtitle="Explore core silhouettes, seasonal editions, and underground culture."
      sectionLabel="Shop by Category"
      singleRow
      shopAllCard={{
        href: "/shop/",
        meta: `${totalStyles} Styles · All Pieces`,
      }}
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
