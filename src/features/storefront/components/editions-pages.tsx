"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatCurrencyPrice, useCurrency } from "../currency";
import { getDiscountPercent, storeProducts, type StoreProduct } from "../data/catalog";
import { StoreIcon } from "./store-icon";

const EDITION_TABS = [
  {
    id: "seasonal",
    index: "01",
    label: "Seasonal Editions",
    href: "/editions/seasonal/",
    image: "/images/subcategory-hoodie-zip-up.webp",
    imageAlt: "Classified heavyweight zip-up hoodie seasonal edition portrait",
    subtitle: "460+ GSM fleece, structured coats, shells, and layered sets.",
  },
  {
    id: "core",
    index: "02",
    label: "Core Essentials",
    href: "/editions/core/",
    image: "/images/subcategory-nsfw-graphic.webp",
    imageAlt: "Classified oversized graphic tee core essential portrait",
    subtitle: "Foundational daily silhouettes built to repeat across seasons.",
  },
  {
    id: "limited",
    index: "03",
    label: "Limited Editions",
    href: "/editions/limited/",
    image: "/images/subcategory-acid-wash.webp",
    imageAlt: "Classified acid wash oversized tee limited edition portrait",
    subtitle: "Small-batch washes, tailored pieces, and tagged limited runs.",
  },
] as const;

type EditionTabId = (typeof EDITION_TABS)[number]["id"];

function EditionsMasthead({
  activeTab,
  eyebrow,
  title,
  description,
  pieceCount,
  scopeLabel,
}: {
  activeTab: EditionTabId;
  eyebrow: string;
  title: string;
  description: string;
  pieceCount: number;
  scopeLabel: string;
}) {
  return (
    <header className="w-full border-b border-[#DEDCD5] dark:border-white/12">
      {/* Sleek utility bar with active emerald underline tabs */}
      <div className="flex w-full flex-col gap-3 border-b border-[#DEDCD5] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-8 xl:px-16 dark:border-white/10">
        <div className="flex items-center gap-3">
          <Link
            href="/shop/"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-[#03bf93]"
          >
            <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
              ←
            </span>
            <span>Store</span>
          </Link>
          <span aria-hidden="true" className="text-zinc-300 dark:text-white/20">
            /
          </span>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-950 dark:text-white">
            Editions
          </span>
        </div>

        <nav
          aria-label="Editions pages"
          className="scrollbar-hide -mb-3 flex items-center gap-5 overflow-x-auto sm:gap-7"
        >
          {EDITION_TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative shrink-0 whitespace-nowrap pb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93] ${
                  isActive
                    ? "text-zinc-950 after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#027559] dark:text-white dark:after:bg-[#03bf93]"
                    : "text-zinc-500 hover:text-zinc-950 dark:text-neutral-400 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Monumental asymmetric masthead */}
      <div className="grid w-full gap-6 px-4 py-7 sm:px-8 sm:py-9 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end lg:gap-12 lg:py-11 xl:px-16">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#027559] dark:text-[#03bf93]">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2.9rem,6.6vw,5.4rem)] font-medium leading-[0.88] tracking-[-0.03em] text-zinc-950 dark:text-white">
            {title}
          </h1>
        </div>

        <div className="flex flex-col justify-between gap-5 lg:border-l lg:border-[#DEDCD5] lg:pl-10 dark:lg:border-white/12">
          <p className="max-w-lg font-sans text-[14px] leading-relaxed text-zinc-600 sm:text-[15px] dark:text-neutral-400">
            {description}
          </p>

          <dl className="flex flex-wrap items-baseline gap-x-7 gap-y-2 border-t border-[#DEDCD5]/80 pt-4 dark:border-white/10">
            <div className="flex items-baseline gap-2">
              <dd className="font-serif text-[1.6rem] font-semibold leading-none text-zinc-950 tabular-nums dark:text-white">
                {String(pieceCount).padStart(2, "0")}
              </dd>
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-zinc-500 dark:text-neutral-400">
                Pieces
              </dt>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#027559] dark:text-[#03bf93]">
                Focus
              </dt>
              <dd className="font-sans text-[13px] font-medium text-zinc-950 dark:text-white">
                {scopeLabel}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </header>
  );
}

function EditionProductCard({ product }: { product: StoreProduct }) {
  const currency = useCurrency();
  const discountPercent = getDiscountPercent(product.price, product.originalPrice);
  const badge = product.comingSoon ? "Coming Soon" : product.dropBadge ?? product.label;

  return (
    <Link
      href={`/product/${product.id}/`}
      className="group/card flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-zinc-100 dark:bg-[#141414]">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          unoptimized
          sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
          className="object-cover object-top transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:scale-[1.035] motion-reduce:transition-none"
        />
        {badge ? (
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-md !bg-black/80 px-2 py-1 font-mono text-[8.5px] font-semibold uppercase tracking-[0.12em] !text-white backdrop-blur-sm">
            {badge}
          </span>
        ) : null}
        {!product.comingSoon && discountPercent ? (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-md bg-[#027559] px-2 py-1 font-sans text-[10px] font-bold tracking-[0.02em] !text-white dark:bg-[#03bf93] dark:!text-[#051410]">
            Save {discountPercent}%
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <p className="font-sans text-[13px] font-medium leading-snug text-zinc-950 transition-colors duration-150 group-hover/card:text-[#027559] dark:text-white dark:group-hover/card:text-[#03bf93] sm:text-[13.5px]">
          {product.name}
        </p>
        {product.categoryLabel ? (
          <p className="mt-0.5 truncate font-sans text-[11.5px] text-zinc-500 dark:text-neutral-400">
            {product.categoryLabel}
          </p>
        ) : null}
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
          {product.comingSoon ? (
            <span className="font-sans text-[12.5px] font-semibold text-zinc-600 dark:text-neutral-300">
              Preview Only
            </span>
          ) : (
            <>
              <span className="font-sans text-[13.5px] font-bold text-zinc-950 dark:text-white">
                {formatCurrencyPrice(product.price ?? 0, currency)}
              </span>
              {product.originalPrice && product.price && product.originalPrice > product.price ? (
                <span className="font-sans text-[11.5px] text-zinc-400 line-through dark:text-neutral-500">
                  {formatCurrencyPrice(product.originalPrice, currency)}
                </span>
              ) : null}
            </>
          )}
        </div>
      </div>
    </Link>
  );
}

function SiblingEditionsBand({ current }: { current: EditionTabId }) {
  const siblings = EDITION_TABS.filter((tab) => tab.id !== current);

  return (
    <section className="mt-16 w-full border-t border-white/10 !bg-[#111111] px-4 py-12 !text-white sm:px-8 lg:mt-20 xl:px-16">
      <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-md">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] !text-[#03bf93]">
            Beyond Seasons.
          </p>
          <h2 className="mt-2 font-serif text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.0] !text-white">
            Explore other editions.
          </h2>
          <p className="mt-2.5 font-sans text-[13.5px] leading-relaxed !text-zinc-300">
            Defined by identity, not by trends. Switch between heavyweight seasonal layers, daily
            core uniforms, and small-batch limited runs.
          </p>
          <Link
            href="/shop/"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full !bg-white px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-black transition-colors hover:!bg-zinc-200"
          >
            <span>Browse Full Store</span>
            <StoreIcon name="arrow-right" size={14} />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:w-[540px] xl:w-[600px]">
          {siblings.map((edition) => (
            <Link
              key={edition.id}
              href={edition.href}
              className="group/sib relative block aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/12 bg-zinc-900 transition-colors hover:border-[#03bf93]/70"
            >
              <Image
                src={edition.image}
                alt={edition.imageAlt}
                fill
                unoptimized
                sizes="(max-width: 639px) 100vw, 290px"
                className="object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/sib:scale-[1.04] motion-reduce:transition-none"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/25 to-transparent"
              />
              <div className="absolute inset-x-4 bottom-4">
                <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] !text-[#03bf93]">
                  Edition {edition.index}
                </p>
                <p className="mt-1 flex items-center justify-between gap-2 font-serif text-[1.55rem] font-medium leading-tight !text-white">
                  <span>{edition.label}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block text-sm !text-[#03bf93] transition-transform duration-150 group-hover/sib:translate-x-1 motion-reduce:transition-none"
                  >
                    →
                  </span>
                </p>
                <p className="mt-1 font-sans text-[12px] leading-snug !text-zinc-300">
                  {edition.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 1. SEASONAL EDITIONS (/editions/seasonal/)
// ---------------------------------------------------------------------------
type SeasonalFilter = "all" | "warmwear" | "outerwear" | "combos";

export function SeasonalEditionsPage() {
  const [filter, setFilter] = useState<SeasonalFilter>("all");

  const seasonalProducts = useMemo(
    () =>
      storeProducts.filter((product) => {
        const cats = product.directoryCategories ?? [];
        return (
          cats.includes("warmwear") ||
          cats.includes("outerwear") ||
          cats.includes("combos") ||
          product.category === "hoodies"
        );
      }),
    [],
  );

  const visibleProducts = useMemo(() => {
    if (filter === "all") return seasonalProducts;
    return seasonalProducts.filter((product) => {
      const cats = product.directoryCategories ?? [];
      return cats.includes(filter);
    });
  }, [filter, seasonalProducts]);

  return (
    <div className="w-full">
      <EditionsMasthead
        activeTab="seasonal"
        eyebrow="Edition 01 · Autumn / Winter"
        title="Seasonal editions."
        description="Substantial 460–500 GSM French terry, structured wool coats, seam-sealed weather shells, and layered monochrome sets."
        pieceCount={seasonalProducts.length}
        scopeLabel="Fleece, Outerwear & Sets"
      />

      {/* Full-bleed dark editorial billboard */}
      <section className="relative w-full overflow-hidden border-b border-white/10 !bg-[#0f0f0f] !text-white">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 right-6 hidden select-none font-serif text-[clamp(8rem,18vw,16rem)] font-medium leading-none tracking-[-0.06em] !text-white/[0.04] xl:block"
        >
          01
        </span>
        <div className="relative z-10 grid w-full gap-8 px-4 py-10 sm:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-12 lg:py-12 xl:px-16">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] !text-[#03bf93]">
              Seasonal Study · 460–500 GSM
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.3rem,4.6vw,3.9rem)] font-medium leading-[0.96] tracking-[-0.025em] !text-white">
              Engineered for cooler air and structured drape.
            </h2>
            <p className="mt-4 max-w-xl font-sans text-[14px] leading-relaxed !text-zinc-300 sm:text-[15px]">
              Heavy loopback hoods, matte zip jackets, wool overcoats, and full-set tracksuits
              layered seamlessly over our 280 GSM daily foundation.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Double-Hooded Fleece", "Outerwear", "Matching Sets"].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/25 bg-white/[0.05] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] !text-white"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/12 bg-zinc-900">
              <Image
                src="/images/subcategory-hoodie-zip-up.webp"
                alt="Classified heavyweight zip-up hoodie"
                fill
                unoptimized
                sizes="(max-width: 1023px) 45vw, 22vw"
                className="object-cover object-top"
              />
            </div>
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/12 bg-zinc-900">
              <Image
                src="/images/subcategory-hoodie-drop-shoulder.webp"
                alt="Classified drop-shoulder heavyweight hoodie"
                fill
                unoptimized
                sizes="(max-width: 1023px) 45vw, 22vw"
                className="object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter strip + full-width grid */}
      <section className="w-full px-4 pt-12 sm:px-8 xl:px-16">
        <div className="flex flex-col gap-4 border-b border-[#DEDCD5] pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-white/12">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#027559] dark:text-[#03bf93]">
              Seasonal Lineup
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.85rem,3vw,2.5rem)] font-medium leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
              Heavy layers &amp; sets.
            </h2>
          </div>

          <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto pb-0.5">
            {(
              [
                { id: "all", label: "All" },
                { id: "warmwear", label: "Warmwear" },
                { id: "outerwear", label: "Outerwear" },
                { id: "combos", label: "Sets & Combos" },
              ] as const
            ).map((opt) => {
              const active = filter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(opt.id)}
                  className={`min-h-8 shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors duration-150 ${
                    active
                      ? "!bg-black !text-white dark:!bg-white dark:!text-black"
                      : "border border-[#DEDCD5] text-zinc-700 hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-neutral-300 dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <EditionProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <SiblingEditionsBand current="seasonal" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. CORE ESSENTIALS (/editions/core/)
// ---------------------------------------------------------------------------
type CoreFilter = "all" | "upperwear" | "bottomwear" | "addons";

export function CoreEssentialsPage() {
  const [filter, setFilter] = useState<CoreFilter>("all");

  const coreProducts = useMemo(
    () =>
      storeProducts.filter((product) => {
        const tag = (product.dropBadge ?? product.label ?? "").trim();
        const cats = product.directoryCategories ?? [];
        const isEverydayCat =
          cats.includes("upperwear") ||
          cats.includes("bottomwear") ||
          cats.includes("add-ons") ||
          cats.includes("carrywear");
        return tag === "Core" || (isEverydayCat && tag !== "Limited" && !product.comingSoon);
      }),
    [],
  );

  const visibleProducts = useMemo(() => {
    if (filter === "all") return coreProducts;
    return coreProducts.filter((product) => {
      const cats = product.directoryCategories ?? [];
      if (filter === "addons") return cats.includes("add-ons") || cats.includes("carrywear");
      return cats.includes(filter);
    });
  }, [coreProducts, filter]);

  return (
    <div className="w-full">
      <EditionsMasthead
        activeTab="core"
        eyebrow="Edition 02 · All-Season Uniform"
        title="Core essentials."
        description="Quiet everyday blocks designed to mix effortlessly without chasing weekly trends — heavyweight tees, relaxed bottoms, and matte daily objects."
        pieceCount={coreProducts.length}
        scopeLabel="Daily Repeatable Uniform"
      />

      {/* Full-bleed split banner highlighting uniform balance */}
      <section className="relative w-full overflow-hidden border-b border-white/10 !bg-[#0f0f0f] !text-white">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 right-6 hidden select-none font-serif text-[clamp(8rem,18vw,16rem)] font-medium leading-none tracking-[-0.06em] !text-white/[0.04] xl:block"
        >
          02
        </span>
        <div className="relative z-10 grid w-full gap-8 px-4 py-10 sm:px-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-center lg:gap-14 lg:py-12 xl:px-16">
          <div className="relative mx-auto aspect-[3/4] w-full max-w-[300px] overflow-hidden rounded-2xl border border-white/12 bg-zinc-900 lg:mx-0 lg:max-w-none">
            <Image
              src="/images/subcategory-nsfw-graphic.webp"
              alt="Classified oversized core graphic tee portrait"
              fill
              unoptimized
              sizes="320px"
              className="object-cover object-top"
            />
          </div>

          <div className="max-w-2xl">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] !text-[#03bf93]">
              Uniform Architecture
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.3rem,4.6vw,3.9rem)] font-medium leading-[0.96] tracking-[-0.025em] !text-white">
              Three layers, zero noise.
            </h2>
            <p className="mt-4 font-sans text-[14px] leading-relaxed !text-zinc-300 sm:text-[15px]">
              Start with compact 280 GSM upperwear, anchor with relaxed wide-leg bottoms, and finish
              with understated matte hardware.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {[
                { num: "01", title: "Tops", body: "Boxy tees, overshirts & core tanks" },
                { num: "02", title: "Bottoms", body: "Sweatpants, jeans & utility shorts" },
                { num: "03", title: "Objects", body: "Headwear, chains & matte slings" },
              ].map((pillar) => (
                <div
                  key={pillar.num}
                  className="rounded-xl border border-white/12 bg-white/[0.04] p-4"
                >
                  <p className="font-mono text-[9.5px] font-bold tracking-[0.18em] !text-[#03bf93]">
                    {pillar.num}
                  </p>
                  <p className="mt-1 font-serif text-[1.35rem] font-medium leading-tight !text-white">
                    {pillar.title}
                  </p>
                  <p className="mt-1 font-sans text-[12px] leading-snug !text-zinc-300">
                    {pillar.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Filter strip + full-width grid */}
      <section className="w-full px-4 pt-12 sm:px-8 xl:px-16">
        <div className="flex flex-col gap-4 border-b border-[#DEDCD5] pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-white/12">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#027559] dark:text-[#03bf93]">
              Core Roster
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.85rem,3vw,2.5rem)] font-medium leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
              All-season pieces.
            </h2>
          </div>

          <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto pb-0.5">
            {(
              [
                { id: "all", label: "All Core" },
                { id: "upperwear", label: "Upperwear" },
                { id: "bottomwear", label: "Bottomwear" },
                { id: "addons", label: "Add-Ons" },
              ] as const
            ).map((opt) => {
              const active = filter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(opt.id)}
                  className={`min-h-8 shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors duration-150 ${
                    active
                      ? "!bg-black !text-white dark:!bg-white dark:!text-black"
                      : "border border-[#DEDCD5] text-zinc-700 hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-neutral-300 dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <EditionProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <SiblingEditionsBand current="core" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. LIMITED EDITIONS (/editions/limited/)
// ---------------------------------------------------------------------------
type LimitedFilter = "all" | "apparel" | "outerwear" | "objects";

export function LimitedEditionsPage() {
  const [filter, setFilter] = useState<LimitedFilter>("all");

  const limitedProducts = useMemo(
    () =>
      storeProducts.filter((product) => {
        const tag = (product.dropBadge ?? product.label ?? "").trim();
        return tag === "Limited";
      }),
    [],
  );

  const visibleProducts = useMemo(() => {
    if (filter === "all") return limitedProducts;
    return limitedProducts.filter((product) => {
      const cats = product.directoryCategories ?? [];
      if (filter === "outerwear") return cats.includes("outerwear") || cats.includes("combos");
      if (filter === "objects") {
        return cats.includes("add-ons") || cats.includes("carrywear") || cats.includes("footwear");
      }
      return (
        cats.includes("upperwear") || cats.includes("warmwear") || cats.includes("bottomwear")
      );
    });
  }, [filter, limitedProducts]);

  return (
    <div className="w-full">
      <EditionsMasthead
        activeTab="limited"
        eyebrow="Edition 03 · Small Batch Runs"
        title="Limited editions."
        description="Enzyme-washed jersey, structured small-batch outerwear, heavy footwear, and signature graphic studies produced in limited quantities."
        pieceCount={limitedProducts.length}
        scopeLabel="Tagged Limited Runs"
      />

      {/* Full-bleed dark editorial billboard */}
      <section className="relative w-full overflow-hidden border-b border-white/10 !bg-[#0f0f0f] !text-white">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 right-6 hidden select-none font-serif text-[clamp(8rem,18vw,16rem)] font-medium leading-none tracking-[-0.06em] !text-white/[0.04] xl:block"
        >
          03
        </span>
        <div className="relative z-10 grid w-full gap-8 px-4 py-10 sm:px-8 lg:grid-cols-[minmax(0,1.2fr)_320px] lg:items-center lg:gap-12 lg:py-12 xl:px-16">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] !text-[#03bf93]">
              Small Batch · No Forced Restocks
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.3rem,4.6vw,3.9rem)] font-medium leading-[0.96] tracking-[-0.025em] !text-white">
              Cut once, finished by hand-checked wash lots.
            </h2>
            <p className="mt-4 max-w-xl font-sans text-[14px] leading-relaxed !text-zinc-300 sm:text-[15px]">
              Each piece tagged Limited represents a tighter production run across acid-washed
              cotton, structured wool layers, and dark eyewear/footwear releases.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/product/acid-wash-oversized-tee/"
                className="inline-flex min-h-11 items-center gap-2 rounded-full !bg-white px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-black transition-colors hover:!bg-zinc-200"
              >
                <span>Featured Acid Wash Tee</span>
                <StoreIcon name="arrow-right" size={14} />
              </Link>
              <Link
                href="/drops/calendar/"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] !text-white transition-colors hover:border-[#03bf93] hover:!text-[#03bf93]"
              >
                <span>Release Calendar</span>
              </Link>
            </div>
          </div>

          <div className="relative mx-auto aspect-[3/4] w-full max-w-[300px] overflow-hidden rounded-2xl border border-white/12 bg-zinc-900 lg:mx-0 lg:max-w-none">
            <Image
              src="/images/subcategory-acid-wash.webp"
              alt="Classified limited edition acid wash oversized tee"
              fill
              unoptimized
              sizes="320px"
              className="object-cover object-top"
            />
          </div>
        </div>
      </section>

      {/* Filter strip + full-width grid */}
      <section className="w-full px-4 pt-12 sm:px-8 xl:px-16">
        <div className="flex flex-col gap-4 border-b border-[#DEDCD5] pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-white/12">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#027559] dark:text-[#03bf93]">
              Small-Batch Index
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.85rem,3vw,2.5rem)] font-medium leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
              Limited pieces.
            </h2>
          </div>

          <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto pb-0.5">
            {(
              [
                { id: "all", label: "All Limited" },
                { id: "apparel", label: "Apparel" },
                { id: "outerwear", label: "Outerwear & Sets" },
                { id: "objects", label: "Footwear & Add-Ons" },
              ] as const
            ).map((opt) => {
              const active = filter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(opt.id)}
                  className={`min-h-8 shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors duration-150 ${
                    active
                      ? "!bg-black !text-white dark:!bg-white dark:!text-black"
                      : "border border-[#DEDCD5] text-zinc-700 hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-neutral-300 dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <EditionProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <SiblingEditionsBand current="limited" />
    </div>
  );
}
