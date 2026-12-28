"use client";

import Image from "next/image";
import Link from "next/link";
import { storeProducts } from "../data/catalog";
import { directoryCategories, type DirectoryCategory } from "../data/category-directory";
import { SUBMENU_THUMBNAILS } from "../data/shop-menu-media";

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

type ShopAllCardConfig = {
  href: string;
  meta: string;
  collageImages?: string[];
};

const DEFAULT_COLLAGE_IMAGES = [
  "/images/menu/upperwear.webp",
  "/images/menu/outerwear.webp",
  "/images/menu/footwear.webp",
];

function DirectoryGrid({
  eyebrow,
  title,
  subtitle,
  sectionLabel,
  rightLink,
  rightMeta,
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
  rightMeta?: { primary: string; secondary?: string };
  backLink?: { href: string; label: string };
  items: DirectoryGridItem[];
  singleRow?: boolean;
  shopAllCard?: ShopAllCardConfig;
}) {
  const isTallShopAll = Boolean(shopAllCard && singleRow && items.length >= 6);
  const isCompactSubGrid = Boolean(shopAllCard && singleRow && !isTallShopAll);

  const gridClass = isTallShopAll
    ? "grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5 lg:grid-cols-5 lg:gap-4"
    : isCompactSubGrid
      ? items.length <= 1
        ? "grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-3.5 lg:grid-cols-2 lg:gap-4"
        : items.length === 2
          ? "grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-3.5 lg:grid-cols-3 lg:gap-4"
          : items.length === 3
            ? "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-4 lg:gap-4"
            : items.length === 4
              ? "grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5 lg:grid-cols-5 lg:gap-4"
              : "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-6 lg:gap-4"
      : singleRow
        ? "grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5 lg:gap-4"
        : items.length >= 5
          ? "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5"
          : "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4";

  const imageSizes = isTallShopAll
    ? "(max-width: 639px) 46vw, (max-width: 1023px) 23vw, 19vw"
    : isCompactSubGrid
      ? items.length >= 5
        ? "(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 16vw"
        : items.length === 4
          ? "(max-width: 639px) 46vw, (max-width: 1023px) 23vw, 19vw"
          : "(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 24vw"
      : singleRow
        ? "(max-width: 639px) 46vw, (max-width: 1023px) 23vw, 19vw"
        : "(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 22vw";

  const isGallerySpread = singleRow;
  const maxWidthClass = isTallShopAll
    ? "w-full lg:mx-auto lg:max-w-[min(100%,calc((100dvh-212px)*1.667))]"
    : isCompactSubGrid
      ? items.length <= 1
        ? "w-full lg:mx-auto lg:max-w-[min(100%,760px,calc((100dvh-212px)*1.333))]"
        : items.length === 2
          ? "w-full lg:mx-auto lg:max-w-[min(100%,1020px,calc((100dvh-212px)*2))]"
          : items.length === 3
            ? "w-full lg:mx-auto lg:max-w-[min(100%,1240px,calc((100dvh-212px)*2.667))]"
            : items.length === 4
              ? "w-full lg:mx-auto lg:max-w-[min(100%,calc((100dvh-212px)*3.333))]"
              : "w-full lg:mx-auto lg:max-w-[min(100%,calc((100dvh-212px)*4))]"
      : "w-full lg:mx-auto lg:max-w-[min(100%,calc((100dvh-212px)*1.333))]";

  const collage =
    shopAllCard?.collageImages && shopAllCard.collageImages.length > 0
      ? shopAllCard.collageImages.slice(0, 3)
      : DEFAULT_COLLAGE_IMAGES;
  const isDenseSixCol = isCompactSubGrid && items.length >= 5;

  return (
    <div
      className={
        isGallerySpread
          ? "store-container pb-10 pt-3.5 sm:pb-12 sm:pt-5 lg:flex lg:min-h-[calc(100dvh-106px)] lg:flex-col lg:justify-center lg:py-5"
          : "store-container pb-10 pt-4 sm:pb-12 sm:pt-6 lg:pb-14 lg:pt-9"
      }
    >
      <div className={isGallerySpread ? maxWidthClass : "w-full"}>
      {/* Header */}
      <header
        className={`relative border-b border-zinc-300/80 dark:border-[#242424] ${
          isGallerySpread
            ? "mb-4 flex items-center justify-between gap-4 pb-3 sm:mb-4 sm:pb-3"
            : "mb-5 pb-5 sm:mb-7 sm:pb-7"
        }`}
      >
        {isGallerySpread ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-px left-0 h-[1.5px] w-10 bg-[#027559] dark:bg-[#03bf93]"
          />
        ) : null}
        {backLink ? (
          isGallerySpread ? (
            <>
              <div className="flex min-w-0 items-center gap-x-2.5 sm:gap-x-3">
                <nav
                  aria-label="Breadcrumb"
                  className="flex shrink-0 items-center font-mono text-[10px] uppercase tracking-[0.16em]"
                >
                  <Link
                    href={backLink.href}
                    aria-label={`Back to ${backLink.label}`}
                    className="group -ml-2 inline-flex min-h-8 items-center gap-1.5 rounded-full px-2 py-1 font-semibold text-zinc-700 transition-colors hover:bg-zinc-200/70 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:ring-[#03bf93]"
                  >
                    <span
                      aria-hidden="true"
                      className="text-[#027559] transition-transform duration-200 ease-out group-hover:-translate-x-0.5 motion-reduce:transition-none dark:text-[#03bf93]"
                    >
                      ←
                    </span>
                    <span className="hidden sm:inline">{backLink.label}</span>
                  </Link>
                  <span aria-hidden="true" className="hidden text-zinc-400 dark:text-neutral-600 sm:inline">
                    /
                  </span>
                </nav>
                <div className="flex min-w-0 items-baseline gap-2.5">
                  <h1 className="truncate text-lg font-extrabold uppercase tracking-[-0.02em] text-zinc-950 dark:text-white sm:text-xl">
                    {title}
                  </h1>
                  <span className="shrink-0 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#027559] tabular-nums dark:text-[#03bf93]">
                    {String(items.length).padStart(2, "0")}
                  </span>
                </div>
              </div>
              {rightMeta ? (
                <div className="flex shrink-0 items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500 tabular-nums dark:text-neutral-400">
                  {rightMeta.secondary ? (
                    <>
                      <span className="hidden sm:inline">{rightMeta.secondary}</span>
                      <span
                        aria-hidden="true"
                        className="hidden h-1 w-1 rounded-full bg-[#027559]/70 dark:bg-[#03bf93]/70 sm:inline-block"
                      />
                    </>
                  ) : null}
                  <span className="text-zinc-800 dark:text-neutral-200">{rightMeta.primary}</span>
                </div>
              ) : null}
            </>
          ) : (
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
          )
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
            {rightMeta ? (
              <div className="flex shrink-0 items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500 tabular-nums dark:text-neutral-400">
                {rightMeta.secondary ? (
                  <>
                    <span className="hidden sm:inline">{rightMeta.secondary}</span>
                    <span
                      aria-hidden="true"
                      className="hidden h-1 w-1 rounded-full bg-[#027559]/70 dark:bg-[#03bf93]/70 sm:inline-block"
                    />
                  </>
                ) : null}
                <span className="text-zinc-800 dark:text-neutral-200">{rightMeta.primary}</span>
              </div>
            ) : rightLink && !shopAllCard ? (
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
      <section aria-labelledby={isGallerySpread ? undefined : "categories-collections-heading"} aria-label={isGallerySpread ? sectionLabel : undefined}>
        {isGallerySpread ? null : (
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
          {shopAllCard ? (
            <Link
              href={shopAllCard.href}
              className={`group relative col-span-full flex flex-col items-stretch justify-between gap-3 overflow-hidden rounded-xl border border-[#0e3a2e] bg-[radial-gradient(ellipse_at_72%_52%,#114638_0%,#051914_54%,#020806_100%)] px-4 py-4 transition-[border-color,box-shadow,transform] duration-300 ease-out hover:border-[#03bf93]/85 hover:shadow-[0_18px_42px_-12px_rgba(3,191,147,0.32)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#03bf93] motion-reduce:transition-none sm:px-5 sm:py-5 ${
                isTallShopAll
                  ? "lg:col-span-1 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-full lg:min-h-0 lg:items-start lg:gap-0 lg:bg-[radial-gradient(ellipse_at_50%_42%,#104235_0%,#051914_50%,#020806_100%)] lg:p-5 xl:p-6"
                  : isDenseSixCol
                    ? "lg:col-span-1 lg:aspect-[2/3] lg:h-auto lg:items-start lg:gap-0 lg:bg-[radial-gradient(ellipse_at_50%_42%,#104235_0%,#051914_50%,#020806_100%)] lg:p-3.5 xl:p-4"
                    : "lg:col-span-1 lg:aspect-[2/3] lg:h-auto lg:items-start lg:gap-0 lg:bg-[radial-gradient(ellipse_at_50%_42%,#104235_0%,#051914_50%,#020806_100%)] lg:p-4 xl:p-5"
              }`}
            >
              {/* Subtle radial dot texture */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.18] [background-image:radial-gradient(rgba(3,191,147,0.55)_0.75px,transparent_0.75px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_78%_68%_at_50%_44%,#000_25%,transparent_100%)]"
              />
              {/* Backlit emerald halo behind the cutout collage */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute right-14 top-1/2 h-28 w-44 -translate-y-1/2 rounded-full bg-[#03bf93]/18 blur-2xl transition-opacity duration-500 ease-out group-hover:opacity-100 motion-reduce:transition-none lg:left-1/2 lg:right-auto lg:-translate-x-1/2 lg:blur-3xl lg:opacity-70 ${
                  isTallShopAll ? "lg:top-[44%] lg:h-56 lg:w-56" : "lg:top-[42%] lg:h-40 lg:w-40"
                }`}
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
              <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 h-2 w-2 border-l border-t border-[#03bf93]/45 lg:left-2.5 lg:top-2.5 lg:h-2.5 lg:w-2.5" />
              <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-2 w-2 border-r border-t border-[#03bf93]/45 lg:right-2.5 lg:top-2.5 lg:h-2.5 lg:w-2.5" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#03bf93]/45 lg:bottom-2.5 lg:left-2.5 lg:h-2.5 lg:w-2.5" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#03bf93]/45 lg:bottom-2.5 lg:right-2.5 lg:h-2.5 lg:w-2.5" />

              {/* Oversized vertical ghosted wordmark (tall desktop spine) */}
              {isTallShopAll ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap text-[clamp(3.25rem,5vw,4.5rem)] font-black uppercase leading-none tracking-[-0.04em] !text-white/[0.045] [writing-mode:vertical-rl] lg:block"
                >
                  CLASSIFIED.
                </span>
              ) : null}

              {/* Top archival index bar */}
              <div className="relative z-10 flex w-full items-center justify-between gap-2">
                <span className="font-mono text-[9.5px] font-semibold tracking-[0.2em] !text-[#03bf93] tabular-nums xl:text-[10px]">
                  01
                </span>
                <span
                  aria-hidden="true"
                  className="inline-flex items-center gap-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.2em] !text-white/60"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#03bf93]" />
                  <span>Drop 01</span>
                </span>
              </div>

              {/* Mobile / tablet horizontal body */}
              <div className="relative z-10 flex w-full items-center justify-between gap-2.5 lg:hidden">
                <div className="min-w-0">
                  <h3 className="text-[1.3rem] font-extrabold uppercase leading-none tracking-[-0.01em] !text-white sm:text-2xl">
                    Shop All<span className="!text-[#03bf93]">.</span>
                  </h3>
                  <p className="mt-1.5 whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.12em] !text-white/70 sm:text-[9.5px] sm:tracking-[0.14em]">
                    {shopAllCard.meta}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none flex items-center -space-x-4 sm:-space-x-3.5"
                  >
                    {collage.length === 1 ? (
                      <div className="relative h-12 w-12 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 motion-reduce:transition-none sm:h-16 sm:w-16">
                        <Image
                          src={collage[0]}
                          alt=""
                          fill
                          unoptimized
                          className="object-contain brightness-125 contrast-105 drop-shadow-[0_8px_14px_rgba(0,0,0,0.9)]"
                        />
                      </div>
                    ) : (
                      <>
                        {collage[2] ? (
                          <div className="relative hidden h-11 w-11 -rotate-6 transition-transform duration-300 ease-out group-hover:-translate-x-0.5 group-hover:-rotate-[9deg] motion-reduce:transition-none min-[390px]:block sm:h-14 sm:w-14">
                            <Image
                              src={collage[2]}
                              alt=""
                              fill
                              unoptimized
                              className="object-contain opacity-90 brightness-125 contrast-105 drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)]"
                            />
                          </div>
                        ) : null}
                        <div className="relative z-10 h-12 w-12 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 motion-reduce:transition-none sm:h-16 sm:w-16">
                          <Image
                            src={collage[0]}
                            alt=""
                            fill
                            unoptimized
                            className="object-contain brightness-125 contrast-105 drop-shadow-[0_8px_14px_rgba(0,0,0,0.9)]"
                          />
                        </div>
                        {collage[1] ? (
                          <div className="relative h-11 w-11 rotate-6 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:rotate-[9deg] motion-reduce:transition-none sm:h-14 sm:w-14">
                            <Image
                              src={collage[1]}
                              alt=""
                              fill
                              unoptimized
                              className="object-contain brightness-125 contrast-105 drop-shadow-[0_6px_12px_rgba(0,0,0,0.85)]"
                            />
                          </div>
                        ) : null}
                      </>
                    )}
                  </div>

                  <span
                    aria-hidden="true"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#03bf93]/50 bg-[#03bf93]/14 text-sm leading-none !text-[#03bf93] transition-[transform,background-color,color] duration-300 ease-out group-hover:translate-x-0.5 group-hover:bg-[#03bf93] group-hover:!text-[#041410] motion-reduce:transition-none sm:h-10 sm:w-10 sm:text-base"
                  >
                    →
                  </span>
                </div>
              </div>

              {/* Desktop artwork collage */}
              {isTallShopAll ? (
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
              ) : (
                <div
                  aria-hidden="true"
                  className="pointer-events-none relative z-10 my-1 hidden w-full flex-1 items-center justify-center lg:flex"
                >
                  {collage.length === 1 ? (
                    <div className="relative aspect-square w-[64%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:scale-[1.06] motion-reduce:transition-none">
                      <Image
                        src={collage[0]}
                        alt=""
                        fill
                        unoptimized
                        className="object-contain brightness-125 contrast-105 drop-shadow-[0_14px_24px_rgba(0,0,0,0.92)]"
                      />
                    </div>
                  ) : collage.length === 2 ? (
                    <div className="relative flex h-full w-full items-center justify-center">
                      <div className="relative h-[78%] w-[52%] -rotate-[7deg] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-1.5 group-hover:-rotate-[10deg] motion-reduce:transition-none">
                        <Image
                          src={collage[0]}
                          alt=""
                          fill
                          unoptimized
                          className="object-contain brightness-125 contrast-105 drop-shadow-[0_12px_20px_rgba(0,0,0,0.9)]"
                        />
                      </div>
                      <div className="relative -ml-6 h-[78%] w-[52%] translate-y-2 rotate-[7deg] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5 group-hover:rotate-[10deg] motion-reduce:transition-none">
                        <Image
                          src={collage[1]}
                          alt=""
                          fill
                          unoptimized
                          className="object-contain brightness-125 contrast-105 drop-shadow-[0_14px_22px_rgba(0,0,0,0.92)]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="relative flex h-full w-full items-center justify-center">
                      <div className="relative h-[68%] w-[44%] -rotate-[9deg] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-1.5 group-hover:-rotate-[12deg] motion-reduce:transition-none">
                        <Image
                          src={collage[1]}
                          alt=""
                          fill
                          unoptimized
                          className="object-contain opacity-90 brightness-125 contrast-105 drop-shadow-[0_10px_18px_rgba(0,0,0,0.88)]"
                        />
                      </div>
                      <div className="relative z-10 -mx-7 h-[86%] w-[56%] -translate-y-1 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:scale-[1.06] motion-reduce:transition-none">
                        <Image
                          src={collage[0]}
                          alt=""
                          fill
                          unoptimized
                          className="object-contain brightness-125 contrast-105 drop-shadow-[0_16px_26px_rgba(0,0,0,0.92)]"
                        />
                      </div>
                      <div className="relative h-[68%] w-[44%] translate-y-1 rotate-[9deg] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5 group-hover:rotate-[12deg] motion-reduce:transition-none">
                        <Image
                          src={collage[2]}
                          alt=""
                          fill
                          unoptimized
                          className="object-contain opacity-90 brightness-125 contrast-105 drop-shadow-[0_10px_18px_rgba(0,0,0,0.88)]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Desktop bottom title & CTA block */}
              <div
                className={`relative z-10 hidden w-full flex-col items-start lg:flex ${
                  isDenseSixCol ? "gap-2.5" : "gap-3"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-px w-full bg-gradient-to-r from-[#03bf93]/55 via-white/15 to-transparent"
                />
                <div className="w-full min-w-0">
                  <h3
                    className={`font-extrabold uppercase leading-[0.94] tracking-[0.02em] !text-white ${
                      isTallShopAll
                        ? "text-[2rem] xl:text-[2.35rem]"
                        : isDenseSixCol
                          ? "text-[1.2rem] xl:text-[1.45rem]"
                          : "text-[1.55rem] xl:text-[1.95rem]"
                    }`}
                  >
                    <span className="block">Shop </span>
                    <span className="block">
                      All<span className="!text-[#03bf93]">.</span>
                    </span>
                  </h3>
                  <p
                    className={`mt-1.5 truncate font-mono uppercase !text-white/70 ${
                      isDenseSixCol
                        ? "text-[8.5px] tracking-[0.11em] xl:text-[9px]"
                        : "text-[9.5px] tracking-[0.14em] xl:text-[10px]"
                    }`}
                  >
                    {shopAllCard.meta}
                  </p>
                </div>

                <div className="flex w-full shrink-0 items-center justify-between gap-2">
                  {isDenseSixCol ? (
                    <span
                      aria-hidden="true"
                      className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.16em] !text-[#03bf93] opacity-80 transition-opacity duration-200 group-hover:opacity-100"
                    >
                      View All
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] !text-[#03bf93] opacity-80 transition-opacity duration-200 group-hover:opacity-100"
                    >
                      Explore Archive
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[#03bf93]/45 bg-[#03bf93]/12 leading-none !text-[#03bf93] transition-[transform,background-color,color] duration-300 ease-out group-hover:translate-x-1 group-hover:bg-[#03bf93] group-hover:!text-[#041410] motion-reduce:transition-none ${
                      isDenseSixCol ? "h-8 w-8 text-sm xl:h-9 xl:w-9" : "h-9 w-9 text-base xl:h-10 xl:w-10"
                    }`}
                  >
                    →
                  </span>
                </div>
              </div>
            </Link>
          ) : null}

          {items.map((item, idx) => {
            const hasHoverScale = item.imageClassName?.includes("group-hover:scale-");
            const imgHoverClass = item.imageClassName
              ? hasHoverScale
                ? item.imageClassName
                : `${item.imageClassName} group-hover:scale-[1.045]`
              : "object-center group-hover:scale-[1.045]";
            const indexLabel = String(idx + (shopAllCard ? 2 : 1)).padStart(2, "0");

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
      rightMeta={{
        secondary: `${totalStyles} Styles`,
        primary: `${String(storeProducts.length).padStart(2, "0")} Pieces`,
      }}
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
 * Subcategory directory page mirroring /categories/ with a leading Shop All card.
 */
export function CategorySubcategoriesPage({ category }: { category: DirectoryCategory }) {
  const totalStyles = directoryCategories.reduce(
    (sum, item) => sum + item.subcategories.length,
    0,
  );
  const categoryPieceCount = storeProducts.filter((product) =>
    product.directoryCategories?.includes(category.id),
  ).length;
  const collageImages = category.subcategories
    .map((sub) => SUBMENU_THUMBNAILS[sub.id]?.src)
    .filter((src): src is string => Boolean(src))
    .slice(0, 3);

  return (
    <DirectoryGrid
      backLink={{ href: "/categories/", label: "Categories" }}
      title={category.name}
      subtitle={category.description}
      sectionLabel={`${category.subcategories.length} Subcategories`}
      rightMeta={{
        secondary: "Drop 01",
        primary: `${String(categoryPieceCount).padStart(2, "0")} ${categoryPieceCount === 1 ? "Piece" : "Pieces"}`,
      }}
      singleRow
      shopAllCard={{
        href: "/shop/#all-products",
        meta: `${totalStyles} Styles · All Pieces`,
        collageImages,
      }}
      items={category.subcategories}
    />
  );
}
