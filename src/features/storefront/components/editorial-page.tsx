"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  APPAREL_GUIDE_TABS,
  CARGO_BODY_ROWS,
  CARGO_GARMENT_ROWS,
  HOODIE_GARMENT_ROWS,
  TEE_GARMENT_ROWS,
  TOP_BODY_ROWS,
  formatSizeMeasure,
  formatSizeRange,
  type ApparelGuideTab,
  type MeasureMode,
  type SizeUnit,
} from "../data/size-guide";
import { StoreIcon } from "./store-icon";

export function EditorialPage({ slug }: { slug: string }) {
  switch (slug) {
    case "about":
      return <AboutPage />;
    case "size-guide":
      return <SizeGuidePage />;
    case "shipping-returns":
      return <ShippingReturnsPage />;
    case "faq":
      return <FaqPage />;
    case "contact":
      return <ContactPage />;
    case "privacy":
      return <LegalPage type="privacy" />;
    case "terms":
      return <LegalPage type="terms" />;
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// ABOUT / OUR STORY PAGE
// ---------------------------------------------------------------------------
export function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-12 lg:pb-24 lg:pt-14">
      <Link
        href="/shop/"
        className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-600 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93]"
      >
        <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
          ←
        </span>
        <span>Back to Shop</span>
      </Link>

      {/* Eyebrow and Headline */}
      <div className="mt-6 max-w-3xl sm:mt-8">
        <p className="font-sans text-[10px] font-medium uppercase tracking-[0.26em] text-[#027559] dark:text-[#03bf93]">
          The Manifesto · Est. 2024
        </p>
        <h1 className="mt-3 font-serif text-[clamp(2.8rem,7vw,5.25rem)] font-medium leading-[0.9] tracking-[-0.03em] text-zinc-950 dark:text-white">
          Not for everyone.
        </h1>
        <p className="mt-5 max-w-2xl font-sans text-[14.5px] leading-relaxed text-zinc-600 sm:text-[16px] sm:leading-7 dark:text-neutral-400">
          Classified. is an independent luxury streetwear house conceived in Dhaka, Bangladesh. We
          build high-density, sculptural everyday pieces defined by radical scarcity, classical human
          symmetry, and brutalist structural design.
        </p>
      </div>

      {/* Hero Visual */}
      <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#DEDCD5] sm:mt-12 lg:aspect-[21/9] dark:border-white/12">
        <Image
          src="/images/campaign-dhaka.webp"
          alt="Classified campaign shoot in Dhaka"
          fill
          unoptimized
          sizes="100vw"
          className="object-cover object-[center_35%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
        <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-2 sm:inset-x-8 sm:bottom-6">
          <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] !text-white">
            Drop 01 · Dhaka City Campaign
          </p>
          <p className="font-sans text-[10px] uppercase tracking-[0.14em] !text-white/75">
            Modelled in Classified Heavyweight Fleece &amp; Combed Cotton
          </p>
        </div>
      </div>

      {/* Brand Pillars */}
      <div className="mt-14 border-t border-[#DEDCD5] pt-10 sm:pt-12 dark:border-white/12">
        <p className="font-sans text-[10px] font-medium uppercase tracking-[0.24em] text-[#027559] dark:text-[#03bf93]">
          Core Principles
        </p>
        <h2 className="mt-2 font-serif text-[clamp(1.85rem,3.4vw,2.6rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white">
          Built with uncompromising intention.
        </h2>

        <div className="mt-7 grid gap-4 sm:grid-cols-3 sm:gap-5">
          {[
            {
              tag: "01 / Scarcity",
              title: "Strict Drop Runs",
              body: "We produce in strictly numbered small editions. No mass replication, no overproduction. Once an archival piece sells out, the pattern enters the vault permanently.",
            },
            {
              tag: "02 / Fabric",
              title: "Heavyweight Engineering",
              body: '280–320 GSM custom-combed compact jersey and 460 GSM French terry fleece. Structured 1.25" ribbed collars that never bacon, pre-shrunk to endure lifetime wear.',
            },
            {
              tag: "03 / Heritage",
              title: "Proudly Made in Bangladesh",
              body: "Milled, tailored, and hand-finished in Bangladesh — home to the world's greatest textile artisans. We celebrate local craftsmanship with global luxury standards.",
            },
          ].map((pillar) => (
            <div
              key={pillar.tag}
              className="rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-6 transition-colors duration-200 hover:border-[#027559]/60 hover:bg-black/[0.035] sm:p-7 dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60 dark:hover:bg-white/[0.05]"
            >
              <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#027559] tabular-nums dark:text-[#03bf93]">
                {pillar.tag}
              </span>
              <h3 className="mt-3 font-serif text-[1.45rem] font-semibold leading-tight text-zinc-950 dark:text-white">
                {pillar.title}
              </h3>
              <p className="mt-2.5 font-sans text-[13px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* The Unboxing Ritual */}
      <div className="mt-14 border-t border-[#DEDCD5] pt-10 sm:pt-12 dark:border-white/12">
        <p className="font-sans text-[10px] font-medium uppercase tracking-[0.24em] text-[#027559] dark:text-[#03bf93]">
          Craft &amp; Presentation
        </p>
        <h2 className="mt-2 font-serif text-[clamp(1.85rem,3.4vw,2.6rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white">
          The unboxing experience.
        </h2>
        <p className="mt-3 max-w-2xl font-sans text-[13.5px] leading-relaxed text-zinc-600 sm:text-[14.5px] dark:text-neutral-400">
          Every Classified garment arrives as a complete collector&apos;s artifact. We obsess over
          every single touchpoint from the magnetic rigid box to the custom woven labels.
        </p>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              src: "/images/packaging-box.webp",
              alt: "Classified Luxury Matte Black Magnetic Rigid Box",
              title: "Magnetic Rigid Box",
              text: "Matte black structure with embossed emerald emblem and folding magnetic lid.",
            },
            {
              src: "/images/tissue-paper.webp",
              alt: "Classified Bespoke Printed Crinkle Tissue Paper",
              title: "Archival Tissue Paper",
              text: "70×90cm custom repeat pattern printed with deep black & green vegetable inks.",
            },
            {
              src: "/images/packaging-tags.webp",
              alt: "Classified Heavy Cotton Collar with Dual Tags",
              title: "Dual Hangtags & Cord",
              text: "Embossed black card, metal eyelet, rope cord, and certified cotton guarantee.",
            },
            {
              src: "/images/care-label.webp",
              alt: "Classified Proudly Made in Bangladesh Care Label",
              title: "Woven Labels & Badges",
              text: "High-density damask side-seam badge and soft satin care instructions.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="group rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-3.5 transition-colors duration-200 hover:border-[#027559]/60 hover:bg-black/[0.035] dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60 dark:hover:bg-white/[0.05]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-zinc-200 dark:bg-zinc-900">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  unoptimized
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 46vw, 24vw"
                  className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transition-none"
                />
              </div>
              <h3 className="mt-3.5 font-sans text-[12px] font-semibold uppercase tracking-[0.08em] text-zinc-950 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-1 font-sans text-[12px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Bottom */}
      <div className="mt-14 flex flex-col justify-between gap-5 border-t border-[#DEDCD5] pt-8 sm:flex-row sm:items-center dark:border-white/12">
        <div>
          <h2 className="font-serif text-[clamp(1.6rem,2.6vw,2.1rem)] font-semibold leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
            Experience Drop 01.
          </h2>
          <p className="mt-1.5 font-sans text-[13px] text-zinc-600 dark:text-neutral-400">
            Discover the current collection before sizes run out.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/shop/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl !bg-black px-5 font-sans text-[11.5px] font-semibold uppercase tracking-[0.14em] !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
          >
            <span>Explore Collection</span>
            <StoreIcon name="arrow-right" size={15} />
          </Link>
          <Link
            href="/membership/"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-zinc-900/25 px-5 font-sans text-[11.5px] font-semibold uppercase tracking-[0.14em] text-zinc-950 transition-colors hover:border-[#027559] hover:text-[#027559] dark:border-white/25 dark:text-white dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
          >
            Join Inner Circle
          </Link>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SIZE GUIDE PAGE
// ---------------------------------------------------------------------------
export function SizeGuidePage() {
  const [unit, setUnit] = useState<SizeUnit>("in");
  const [mode, setMode] = useState<MeasureMode>("garment");
  const [category, setCategory] = useState<ApparelGuideTab>("tees");

  const formatMeasure = (val: number) => formatSizeMeasure(val, unit);
  const formatRange = (range: readonly [number, number]) => formatSizeRange(range, unit);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-12 lg:pb-24 lg:pt-14">
      <Link
        href="/shop/"
        className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-600 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93]"
      >
        <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
          ←
        </span>
        <span>Back to Shop</span>
      </Link>

      {/* Editorial Header */}
      <div className="mt-6 border-b border-[#DEDCD5] pb-8 sm:mt-8 dark:border-white/12">
        <p className="font-sans text-[10px] font-medium uppercase tracking-[0.26em] text-[#027559] dark:text-[#03bf93]">
          Fit Consultation
        </p>
        <h1 className="mt-2.5 font-serif text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[0.95] tracking-[-0.025em] text-zinc-950 dark:text-white">
          Size guide.
        </h1>
        <p className="mt-4 max-w-2xl font-sans text-[13.5px] leading-relaxed text-zinc-600 sm:text-[15px] dark:text-neutral-400">
          Classified pieces are cut with an intentional, architectural silhouette. Our t-shirts and
          hoodies feature relaxed dropped shoulders, wide sleeves, and a structured boxy drape. Take
          your normal size for the intended oversized look, or size down for a closer classic fit.
        </p>
      </div>

      {/* Controls: Category Pills + Product Size / Size Guide + IN / CM */}
      <div className="mt-7 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto">
          {APPAREL_GUIDE_TABS.map((item) => {
            const active = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id)}
                className={`min-h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 font-sans text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] sm:px-4 dark:focus-visible:ring-[#03bf93] ${
                  active
                    ? "!bg-black !text-white hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
                    : "bg-zinc-200/70 text-zinc-700 hover:bg-zinc-300/75 hover:text-zinc-950 dark:bg-white/10 dark:text-neutral-300 dark:hover:bg-white/15 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start sm:gap-3">
          <div className="flex items-center gap-1 rounded-lg border border-[#DEDCD5] p-1 dark:border-white/15">
            <button
              type="button"
              onClick={() => setMode("garment")}
              className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors duration-150 sm:px-3.5 sm:text-[11px] sm:tracking-[0.08em] ${
                mode === "garment"
                  ? "!bg-black !text-white hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
                  : "text-zinc-600 hover:bg-black/[0.06] hover:text-zinc-950 dark:text-neutral-400 dark:hover:bg-white/12 dark:hover:text-white"
              }`}
            >
              Product Size
            </button>
            <button
              type="button"
              onClick={() => setMode("body")}
              className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors duration-150 sm:px-3.5 sm:text-[11px] sm:tracking-[0.08em] ${
                mode === "body"
                  ? "!bg-black !text-white hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
                  : "text-zinc-600 hover:bg-black/[0.06] hover:text-zinc-950 dark:text-neutral-400 dark:hover:bg-white/12 dark:hover:text-white"
              }`}
            >
              Size Guide
            </button>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[#DEDCD5] p-1 dark:border-white/15">
            {(["in", "cm"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setUnit(option)}
                className={`cursor-pointer rounded-md px-2.5 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors duration-150 sm:text-[10.5px] ${
                  unit === option
                    ? "!bg-black !text-white hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
                    : "text-zinc-500 hover:bg-black/[0.06] hover:text-zinc-950 dark:text-neutral-400 dark:hover:bg-white/12 dark:hover:text-white"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Measurements Table (scrollbar-free across phone & desktop) */}
      <div className="scrollbar-hide mt-5 overflow-x-auto rounded-2xl border border-[#DEDCD5] bg-black/[0.015] dark:border-white/12 dark:bg-[#141414]">
        {mode === "garment" ? (
          category === "cargo" ? (
            <table className="w-full text-left font-sans text-[11px] sm:text-[13.5px]">
              <thead className="border-b border-[#DEDCD5] bg-black/[0.03] text-[9px] font-semibold uppercase tracking-[0.08em] text-zinc-500 sm:text-[10px] sm:tracking-[0.12em] dark:border-white/12 dark:bg-white/[0.04] dark:text-neutral-400">
                <tr>
                  <th className="px-2.5 py-3 sm:px-5 sm:py-3.5">Size</th>
                  <th className="px-2 py-3 sm:px-5 sm:py-3.5">
                    <span className="sm:hidden">Waist</span>
                    <span className="hidden sm:inline">Waist (Relaxed / Stretched)</span>
                  </th>
                  <th className="px-2 py-3 sm:px-5 sm:py-3.5">Inseam</th>
                  <th className="px-2 py-3 sm:px-5 sm:py-3.5">Thigh</th>
                  <th className="px-2.5 py-3 sm:px-5 sm:py-3.5">
                    <span className="sm:hidden">Hem</span>
                    <span className="hidden sm:inline">Leg Opening</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DEDCD5]/80 tabular-nums dark:divide-white/8">
                {CARGO_GARMENT_ROWS.map((row) => (
                  <tr
                    key={row.size}
                    className="group transition-colors duration-150 hover:bg-black/[0.035] dark:hover:bg-white/[0.05]"
                  >
                    <td className="whitespace-nowrap px-2.5 py-3 font-semibold text-zinc-950 transition-colors duration-150 group-hover:text-[#027559] sm:px-5 sm:py-4 dark:text-white dark:group-hover:text-[#03bf93]">
                      <span className="sm:hidden">{row.size.split(" ")[0]}</span>
                      <span className="hidden sm:inline">{row.size}</span>
                    </td>
                    <td className="whitespace-nowrap px-2 py-3 text-zinc-700 sm:px-5 sm:py-4 dark:text-neutral-300">
                      {formatRange(row.waist)}
                    </td>
                    {row.rest.map((val, idx) => (
                      <td
                        key={idx}
                        className="whitespace-nowrap px-2 py-3 text-zinc-700 last:px-2.5 sm:px-5 sm:py-4 sm:last:px-5 dark:text-neutral-300"
                      >
                        {formatMeasure(val)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left font-sans text-[11px] sm:text-[13.5px]">
              <thead className="border-b border-[#DEDCD5] bg-black/[0.03] text-[9px] font-semibold uppercase tracking-[0.08em] text-zinc-500 sm:text-[10px] sm:tracking-[0.12em] dark:border-white/12 dark:bg-white/[0.04] dark:text-neutral-400">
                <tr>
                  <th className="px-2.5 py-3 sm:px-5 sm:py-3.5">Size</th>
                  <th className="px-2 py-3 sm:px-5 sm:py-3.5">
                    <span className="sm:hidden">Chest</span>
                    <span className="hidden sm:inline">
                      {category === "tees" ? "Chest (Pit to Pit)" : "Chest Width"}
                    </span>
                  </th>
                  <th className="px-2 py-3 sm:px-5 sm:py-3.5">
                    <span className="sm:hidden">Length</span>
                    <span className="hidden sm:inline">Body Length</span>
                  </th>
                  <th className="px-2 py-3 sm:px-5 sm:py-3.5">
                    <span className="sm:hidden">Shoulder</span>
                    <span className="hidden sm:inline">Shoulder Width</span>
                  </th>
                  <th className="px-2.5 py-3 sm:px-5 sm:py-3.5">
                    <span className="sm:hidden">Sleeve</span>
                    <span className="hidden sm:inline">Sleeve Length</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DEDCD5]/80 tabular-nums dark:divide-white/8">
                {(category === "tees" ? TEE_GARMENT_ROWS : HOODIE_GARMENT_ROWS).map((row) => (
                  <tr
                    key={row.size}
                    className="group transition-colors duration-150 hover:bg-black/[0.035] dark:hover:bg-white/[0.05]"
                  >
                    <td className="whitespace-nowrap px-2.5 py-3 font-semibold text-zinc-950 transition-colors duration-150 group-hover:text-[#027559] sm:px-5 sm:py-4 dark:text-white dark:group-hover:text-[#03bf93]">
                      <span className="sm:hidden">{row.size.split(" ")[0]}</span>
                      <span className="hidden sm:inline">{row.size}</span>
                    </td>
                    {row.values.map((val, idx) => (
                      <td
                        key={idx}
                        className="whitespace-nowrap px-2 py-3 text-zinc-700 last:px-2.5 sm:px-5 sm:py-4 sm:last:px-5 dark:text-neutral-300"
                      >
                        {formatMeasure(val)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )
        ) : category === "cargo" ? (
          <table className="w-full text-left font-sans text-[11.5px] sm:text-[13.5px]">
            <thead className="border-b border-[#DEDCD5] bg-black/[0.03] text-[9.5px] font-semibold uppercase tracking-[0.1em] text-zinc-500 sm:text-[10px] sm:tracking-[0.12em] dark:border-white/12 dark:bg-white/[0.04] dark:text-neutral-400">
              <tr>
                <th className="px-3 py-3 sm:px-5 sm:py-3.5">Size</th>
                <th className="px-3 py-3 sm:px-5 sm:py-3.5">
                  <span className="sm:hidden">Waist</span>
                  <span className="hidden sm:inline">Natural Waist</span>
                </th>
                <th className="px-3 py-3 sm:px-5 sm:py-3.5">Hip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DEDCD5]/80 tabular-nums dark:divide-white/8">
              {CARGO_BODY_ROWS.map((row) => (
                <tr
                  key={row.size}
                  className="group transition-colors duration-150 hover:bg-black/[0.035] dark:hover:bg-white/[0.05]"
                >
                  <td className="whitespace-nowrap px-3 py-3 font-semibold text-zinc-950 transition-colors duration-150 group-hover:text-[#027559] sm:px-5 sm:py-4 dark:text-white dark:group-hover:text-[#03bf93]">
                    {row.size}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-zinc-700 sm:px-5 sm:py-4 dark:text-neutral-300">
                    {formatRange(row.waist)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-zinc-700 sm:px-5 sm:py-4 dark:text-neutral-300">
                    {formatRange(row.hip)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left font-sans text-[11.5px] sm:text-[13.5px]">
            <thead className="border-b border-[#DEDCD5] bg-black/[0.03] text-[9.5px] font-semibold uppercase tracking-[0.1em] text-zinc-500 sm:text-[10px] sm:tracking-[0.12em] dark:border-white/12 dark:bg-white/[0.04] dark:text-neutral-400">
              <tr>
                <th className="px-3 py-3 sm:px-5 sm:py-3.5">Size</th>
                <th className="px-3 py-3 sm:px-5 sm:py-3.5">
                  <span className="sm:hidden">Chest</span>
                  <span className="hidden sm:inline">Body Chest</span>
                </th>
                <th className="px-3 py-3 sm:px-5 sm:py-3.5">
                  <span className="sm:hidden">Waist</span>
                  <span className="hidden sm:inline">Natural Waist</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DEDCD5]/80 tabular-nums dark:divide-white/8">
              {TOP_BODY_ROWS.map((row) => (
                <tr
                  key={row.size}
                  className="group transition-colors duration-150 hover:bg-black/[0.035] dark:hover:bg-white/[0.05]"
                >
                  <td className="whitespace-nowrap px-3 py-3 font-semibold text-zinc-950 transition-colors duration-150 group-hover:text-[#027559] sm:px-5 sm:py-4 dark:text-white dark:group-hover:text-[#03bf93]">
                    {row.size}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-zinc-700 sm:px-5 sm:py-4 dark:text-neutral-300">
                    {formatRange(row.chest)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-zinc-700 sm:px-5 sm:py-4 dark:text-neutral-300">
                    {formatRange(row.waist)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-3 flex flex-nowrap items-center justify-between gap-3">
        <span className="min-w-0 truncate font-sans text-[11px] text-zinc-500 dark:text-neutral-500">
          {mode === "body"
            ? "Body fit reference — chest, waist & hips."
            : "Measured flat, seam to seam."}
        </span>
        <Link
          href="/shop/"
          className="shrink-0 whitespace-nowrap font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#027559] underline-offset-4 transition-colors duration-150 hover:underline dark:text-[#03bf93]"
        >
          Shop all →
        </Link>
      </div>

      {/* Model Stats Reference */}
      <div className="mt-14 border-t border-[#DEDCD5] pt-10 dark:border-white/12">
        <h2 className="font-serif text-[clamp(1.75rem,3vw,2.35rem)] font-semibold leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
          Campaign model reference.
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-5 font-sans text-[13px] leading-relaxed text-zinc-600 transition-colors duration-200 hover:border-[#027559]/60 hover:bg-black/[0.035] dark:border-white/12 dark:bg-[#141414] dark:text-neutral-400 dark:hover:border-[#03bf93]/60 dark:hover:bg-white/[0.05]">
            <p className="font-semibold text-zinc-950 dark:text-white">
              Male Model <span className="font-normal text-zinc-500 dark:text-neutral-500">(left in campaign)</span>
            </p>
            <p className="mt-1">Height: 6&apos;1&quot; (185 cm) · Weight: 74 kg</p>
            <p className="mt-1">
              Wearing{" "}
              <span className="font-medium text-zinc-950 dark:text-white">
                Signature Hoodie L
              </span>{" "}
              ·{" "}
              <span className="font-medium text-zinc-950 dark:text-white">Utility Cargo L</span>
            </p>
          </div>
          <div className="rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-5 font-sans text-[13px] leading-relaxed text-zinc-600 transition-colors duration-200 hover:border-[#027559]/60 hover:bg-black/[0.035] dark:border-white/12 dark:bg-[#141414] dark:text-neutral-400 dark:hover:border-[#03bf93]/60 dark:hover:bg-white/[0.05]">
            <p className="font-semibold text-zinc-950 dark:text-white">
              Female Model <span className="font-normal text-zinc-500 dark:text-neutral-500">(right in campaign)</span>
            </p>
            <p className="mt-1">Height: 5&apos;8&quot; (172 cm) · Weight: 54 kg</p>
            <p className="mt-1">
              Wearing{" "}
              <span className="font-medium text-zinc-950 dark:text-white">
                Core Oversized Tee M
              </span>{" "}
              ·{" "}
              <span className="font-medium text-zinc-950 dark:text-white">Utility Cargo S</span>
            </p>
          </div>
        </div>
      </div>

      {/* Measuring Instructions */}
      <div className="mt-14 border-t border-[#DEDCD5] pt-10 dark:border-white/12">
        <h2 className="font-serif text-[clamp(1.75rem,3vw,2.35rem)] font-semibold leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
          How to measure your garment.
        </h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-3">
          {[
            {
              index: "01",
              title: "Chest",
              text: "Lay your favorite tee flat. Measure from armpit seam to armpit seam straight across.",
            },
            {
              index: "02",
              title: "Length",
              text: "Measure from the highest point of the shoulder collar seam down to the bottom hem.",
            },
            {
              index: "03",
              title: "Shoulder",
              text: "Measure straight across the back from shoulder seam to shoulder seam.",
            },
          ].map((item) => (
            <li
              key={item.index}
              className="rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-5 font-sans text-[13px] leading-relaxed text-zinc-600 transition-colors duration-200 hover:border-[#027559]/60 hover:bg-black/[0.035] dark:border-white/12 dark:bg-[#141414] dark:text-neutral-400 dark:hover:border-[#03bf93]/60 dark:hover:bg-white/[0.05]"
            >
              <span className="font-sans text-[10px] font-semibold tracking-[0.18em] text-[#027559] tabular-nums dark:text-[#03bf93]">
                {item.index}
              </span>
              <p className="mt-1.5 font-semibold text-zinc-950 dark:text-white">{item.title}</p>
              <p className="mt-1">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Footwear & Accessories Note + Contact CTA */}
      <div className="mt-14 flex flex-col justify-between gap-4 border-t border-[#DEDCD5] pt-8 sm:flex-row sm:items-center dark:border-white/12">
        <p className="max-w-xl font-sans text-[12.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
          Footwear follows standard EU sizing (40–45). Add-ons and carrywear come in an adjustable
          universal One Size unless noted on the product page.
        </p>
        <Link
          href="/contact/"
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#027559] underline-offset-4 transition-colors hover:underline dark:text-[#03bf93]"
        >
          <span>Need fit help? Contact us</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SHIPPING & RETURNS PAGE
// ---------------------------------------------------------------------------
export function ShippingReturnsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-12 lg:pb-24 lg:pt-14">
      <Link
        href="/shop/"
        className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-600 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93]"
      >
        <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
          ←
        </span>
        <span>Back to Shop</span>
      </Link>

      <div className="mt-6 border-b border-[#DEDCD5] pb-8 sm:mt-8 dark:border-white/12">
        <p className="font-sans text-[10px] font-medium uppercase tracking-[0.26em] text-[#027559] dark:text-[#03bf93]">
          Order Logistics
        </p>
        <h1 className="mt-2.5 font-serif text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[0.95] tracking-[-0.025em] text-zinc-950 dark:text-white">
          Shipping &amp; returns.
        </h1>
        <p className="mt-4 max-w-2xl font-sans text-[13.5px] leading-relaxed text-zinc-600 sm:text-[15px] dark:text-neutral-400">
          Every Classified piece is dispatched in bespoke rigid packaging from our central warehouse
          in Dhaka. We partner with express couriers to deliver your pieces safely and quickly.
        </p>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        {/* Domestic Shipping */}
        <div className="rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-6 transition-colors duration-200 hover:border-[#027559]/60 sm:p-8 dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60">
          <div className="flex items-center gap-3">
            <StoreIcon name="box" size={20} className="shrink-0 text-[#027559] dark:text-[#03bf93]" />
            <h2 className="font-serif text-[1.6rem] font-semibold leading-none tracking-[-0.015em] text-zinc-950 dark:text-white">
              Domestic delivery (Bangladesh).
            </h2>
          </div>

          <div className="mt-6 space-y-5 font-sans text-[13px] text-zinc-600 dark:text-neutral-400">
            <div className="border-b border-[#DEDCD5] pb-4 dark:border-white/10">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-semibold text-zinc-950 dark:text-white">
                  Inside Dhaka Metro
                </span>
                <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#027559] tabular-nums dark:text-[#03bf93]">
                  24–48 Hours · ৳100
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed">
                Hand-delivered via direct express logistics in rigid outer transport cartons. Free
                on orders above ৳5,000.
              </p>
            </div>

            <div className="border-b border-[#DEDCD5] pb-4 dark:border-white/10">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-semibold text-zinc-950 dark:text-white">
                  Nationwide (Outside Dhaka)
                </span>
                <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#027559] tabular-nums dark:text-[#03bf93]">
                  2–4 Business Days · ৳150
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed">
                Full coverage across Chittagong, Sylhet, Rajshahi, Khulna, and all district towns
                via verified courier partners with live SMS tracking.
              </p>
            </div>

            <div>
              <p className="font-semibold text-zinc-950 dark:text-white">
                Payment Methods Supported
              </p>
              <p className="mt-1 leading-relaxed">
                Cash on Delivery (COD), bKash, Nagad, Visa, Mastercard, and American Express.
              </p>
            </div>
          </div>
        </div>

        {/* International Shipping */}
        <div className="rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-6 transition-colors duration-200 hover:border-[#027559]/60 sm:p-8 dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60">
          <div className="flex items-center gap-3">
            <StoreIcon
              name="arrow-up-right"
              size={20}
              className="shrink-0 text-[#027559] dark:text-[#03bf93]"
            />
            <h2 className="font-serif text-[1.6rem] font-semibold leading-none tracking-[-0.015em] text-zinc-950 dark:text-white">
              International delivery.
            </h2>
          </div>

          <div className="mt-6 space-y-5 font-sans text-[13px] text-zinc-600 dark:text-neutral-400">
            <div className="border-b border-[#DEDCD5] pb-4 dark:border-white/10">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-semibold text-zinc-950 dark:text-white">
                  Global Express (DHL / FedEx)
                </span>
                <span className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#027559] tabular-nums dark:text-[#03bf93]">
                  3–7 Business Days
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed">
                Fully insured air express to North America, UK, Europe, Middle East, and Asia
                Pacific. Real-time end-to-end tracking provided at dispatch.
              </p>
            </div>

            <div>
              <p className="font-semibold text-zinc-950 dark:text-white">Customs &amp; Duties</p>
              <p className="mt-1 leading-relaxed">
                International shipments may be subject to local import taxes and VAT upon arrival
                depending on your country&apos;s customs threshold.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Exchange Policy */}
      <div className="mt-5 rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-6 transition-colors duration-200 hover:border-[#027559]/60 sm:p-8 dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60">
        <div className="flex items-center gap-3">
          <StoreIcon
            name="shield"
            size={20}
            className="shrink-0 text-[#027559] dark:text-[#03bf93]"
          />
          <h2 className="font-serif text-[1.6rem] font-semibold leading-none tracking-[-0.015em] text-zinc-950 dark:text-white">
            7-day hassle-free exchange policy.
          </h2>
        </div>

        <div className="mt-6 grid gap-6 font-sans text-[13px] text-zinc-600 sm:grid-cols-3 dark:text-neutral-400">
          {[
            {
              step: "01",
              title: "Eligibility",
              body: "Garments must be unworn, unwashed, unaltered, and with all original tags, tissue paper, and presentation box intact.",
            },
            {
              step: "02",
              title: "Exchange Initiation",
              body: "Reach out to our concierge within 7 days of receiving your package with your order number and desired replacement size.",
            },
            {
              step: "03",
              title: "Doorstep Swap",
              body: "For Dhaka metro orders, our delivery partner handles doorstep swap. For outside Dhaka, reverse pickup is scheduled.",
            },
          ].map((item) => (
            <div key={item.step}>
              <span className="font-sans text-[10px] font-semibold tracking-[0.18em] text-[#027559] tabular-nums dark:text-[#03bf93]">
                {item.step}
              </span>
              <h3 className="mt-1 font-semibold text-zinc-950 dark:text-white">{item.title}</h3>
              <p className="mt-1.5 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Return & Cancellation Policy */}
      <div
        id="return-policy"
        className="mt-5 scroll-mt-28 rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-6 transition-colors duration-200 hover:border-[#027559]/60 sm:p-8 dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60"
      >
        <div className="flex items-center gap-3">
          <StoreIcon
            name="shield"
            size={20}
            className="shrink-0 text-[#027559] dark:text-[#03bf93]"
          />
          <h2 className="font-serif text-[1.6rem] font-semibold leading-none tracking-[-0.015em] text-zinc-950 dark:text-white">
            Return &amp; order cancellation policy.
          </h2>
        </div>

        <div className="mt-6 grid gap-6 font-sans text-[13px] text-zinc-600 sm:grid-cols-2 dark:text-neutral-400">
          <div>
            <h3 className="font-semibold text-zinc-950 dark:text-white">
              Why We Don&apos;t Accept Returns at Any Time
            </h3>
            <p className="mt-2 leading-relaxed">
              Every Classified. release is produced in strictly limited, numbered small batches.
              Accepting open-ended returns or late returns compromises garment hygiene, quality
              control, and archive scarcity once a drop closes. Only unworn, unwashed pieces with
              all original tags and rigid packaging intact are eligible for a size exchange within 7
              days of delivery (or replacement if defective on arrival).
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-zinc-950 dark:text-white">
              Why Orders Cannot Be Cancelled on Time Variations
            </h3>
            <p className="mt-2 leading-relaxed">
              As soon as an order is confirmed, it enters immediate allocation, quality inspection,
              bespoke rigid-box packing, and courier dispatch. Because your piece is reserved from a
              finite drop and handed over to express logistics, orders cannot be cancelled or
              refunded due to courier transit time variations, traffic, weather, or regional
              delivery delays.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Help Row */}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#DEDCD5] pt-8 dark:border-white/12">
        <p className="font-sans text-[13px] text-zinc-600 dark:text-neutral-400">
          Need help with a shipment or size swap?
        </p>
        <div className="flex items-center gap-5">
          <Link
            href="/faq/"
            className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-600 underline-offset-4 transition-colors hover:text-[#027559] hover:underline dark:text-neutral-400 dark:hover:text-[#03bf93]"
          >
            FAQs →
          </Link>
          <Link
            href="/contact/"
            className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#027559] underline-offset-4 transition-colors hover:underline dark:text-[#03bf93]"
          >
            Contact concierge →
          </Link>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// FAQS PAGE
// ---------------------------------------------------------------------------
type FaqCategory = "drops" | "garments" | "shipping" | "packaging";

export function FaqPage() {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>("drops");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs: Record<FaqCategory, { q: string; a: string }[]> = {
    drops: [
      {
        q: "How do Classified. drops work?",
        a: "Classified operates on small-batch scheduled releases. Each drop is limited to a finite number of pieces. Once an edition sells out, the exact same graphic and cut will not be reprinted, preserving archive value.",
      },
      {
        q: "How do I secure an allocation before the public?",
        a: "Members of the Classified Inner Circle receive early drop access codes 15 minutes before the public release time. Sign up on our Membership page to get on the priority list.",
      },
      {
        q: "Will sold out pieces ever restock?",
        a: "Core pieces (like the Core Oversized Tee) may receive seasonal colorway iterations, but numbered archive graphics and collaborative drops are strictly single-run releases.",
      },
    ],
    garments: [
      {
        q: "What fabric weights (GSM) are used?",
        a: "We use ultra-heavyweight fabrics: our graphic t-shirts are crafted from 280 GSM compact combed cotton jersey, and our signature hoodies are knitted from 460 GSM French terry fleece with high structural drape.",
      },
      {
        q: "How should I wash and care for my garments?",
        a: "Machine wash cold inside-out on a gentle cycle (maximum 30°C) with like colors. Avoid bleach and tumble drying high. Hang or lay flat to dry in shade to maintain the structural rib collar and print longevity.",
      },
      {
        q: "What printing technique is used on the graphics?",
        a: "We utilize high-density discharge screen printing and premium soft-hand inks. The graphic becomes part of the cotton fibers rather than sitting as a stiff plastic layer on top, remaining breathable and crack-resistant.",
      },
    ],
    shipping: [
      {
        q: "How long does shipping take inside Dhaka and nationwide?",
        a: "Dhaka deliveries arrive within 24 to 48 hours. Nationwide deliveries across Bangladesh take 2 to 4 business days via tracked express couriers. International express via DHL takes 3 to 7 business days.",
      },
      {
        q: "Can I pay using Cash on Delivery (COD)?",
        a: "Yes. Cash on Delivery is available across all 64 districts in Bangladesh. We also accept bKash, Nagad, Visa, Mastercard, and American Express.",
      },
      {
        q: "What if the size doesn't fit me?",
        a: "We offer a 7-day hassle-free exchange window. Simply contact our support team, and we will swap your unworn piece for your preferred size.",
      },
    ],
    packaging: [
      {
        q: "What is included with my unboxing?",
        a: "Every order arrives in our custom matte black magnetic presentation box, wrapped in 70×90cm bespoke printed tissue paper, with thick hangtags, metal eyelets, and an archival thank-you art print.",
      },
      {
        q: "Are the acrylic streetwear tags included?",
        a: "Limited-edition acrylic charms and keychains are included with select launch bundles and are also available as standalone accessory pieces in our shop.",
      },
    ],
  };

  const currentFaqs = faqs[activeCategory];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-12 lg:pb-24 lg:pt-14">
      <Link
        href="/shop/"
        className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-600 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93]"
      >
        <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
          ←
        </span>
        <span>Back to Shop</span>
      </Link>

      <div className="mt-6 border-b border-[#DEDCD5] pb-8 sm:mt-8 dark:border-white/12">
        <p className="font-sans text-[10px] font-medium uppercase tracking-[0.26em] text-[#027559] dark:text-[#03bf93]">
          Help &amp; Answers
        </p>
        <h1 className="mt-2.5 font-serif text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[0.95] tracking-[-0.025em] text-zinc-950 dark:text-white">
          Frequently asked questions.
        </h1>
        <p className="mt-4 max-w-2xl font-sans text-[13.5px] leading-relaxed text-zinc-600 sm:text-[15px] dark:text-neutral-400">
          Everything you need to know about Classified drops, fabric engineering, sizing, shipping,
          and packaging.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="scrollbar-hide mt-7 flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: "drops", label: "Drops & Releases" },
          { id: "garments", label: "Garment & Fabric" },
          { id: "shipping", label: "Shipping & Orders" },
          { id: "packaging", label: "Packaging & Care" },
        ].map((tab) => {
          const active = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveCategory(tab.id as FaqCategory);
                setOpenIndex(0);
              }}
              className={`min-h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 font-sans text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] sm:px-4 dark:focus-visible:ring-[#03bf93] ${
                active
                  ? "!bg-black !text-white hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
                  : "bg-zinc-200/70 text-zinc-700 hover:bg-zinc-300/75 hover:text-zinc-950 dark:bg-white/10 dark:text-neutral-300 dark:hover:bg-white/15 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Accordion */}
      <div className="mt-6 max-w-4xl space-y-3">
        {currentFaqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={faq.q}
              className={`rounded-2xl border transition-colors duration-200 ${
                isOpen
                  ? "border-[#027559]/50 bg-black/[0.025] dark:border-[#03bf93]/50 dark:bg-[#141414]"
                  : "border-[#DEDCD5] bg-black/[0.015] hover:border-[#027559]/40 dark:border-white/12 dark:bg-[#141414]/75 dark:hover:border-[#03bf93]/40"
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
              >
                <span className="font-serif text-[clamp(1.2rem,2.4vw,1.45rem)] font-semibold leading-snug tracking-[-0.01em] text-zinc-950 dark:text-white">
                  {faq.q}
                </span>
                <span
                  aria-hidden="true"
                  className={`inline-block shrink-0 font-sans text-[22px] font-light leading-none text-zinc-700 transition-transform duration-200 dark:text-neutral-400 ${
                    isOpen ? "rotate-45 text-[#027559] dark:text-[#03bf93]" : ""
                  }`}
                >
                  +
                </span>
              </button>
              {isOpen ? (
                <p className="px-5 pb-5 font-sans text-[13.5px] leading-relaxed text-zinc-600 sm:px-6 sm:pb-6 dark:text-neutral-400">
                  {faq.a}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Still need help */}
      <div className="mt-14 flex flex-col justify-between gap-4 border-t border-[#DEDCD5] pt-8 sm:flex-row sm:items-center dark:border-white/12">
        <p className="font-sans text-[13px] text-zinc-600 dark:text-neutral-400">
          Have a specific question not covered here? Our concierge is happy to help.
        </p>
        <div className="flex flex-wrap items-center gap-5">
          <Link
            href="/size-guide/"
            className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-600 underline-offset-4 transition-colors hover:text-[#027559] hover:underline dark:text-neutral-400 dark:hover:text-[#03bf93]"
          >
            Size guide →
          </Link>
          <Link
            href="/contact/"
            className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#027559] underline-offset-4 transition-colors hover:underline dark:text-[#03bf93]"
          >
            Contact concierge →
          </Link>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// CONTACT PAGE
// ---------------------------------------------------------------------------
const CONTACT_TOPICS = [
  "Order Inquiry",
  "Sizing Consultation",
  "Drop Allocation",
  "Press & Wholesale",
  "General",
] as const;

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [subject, setSubject] = useState<string>(CONTACT_TOPICS[0]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-12 lg:pb-24 lg:pt-14">
      <Link
        href="/shop/"
        className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-600 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93]"
      >
        <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
          ←
        </span>
        <span>Back to Shop</span>
      </Link>

      <div className="mt-6 grid gap-12 sm:mt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start lg:gap-16 xl:gap-20">
        {/* Left Column: Editorial Heading + Studio Info + Socials */}
        <div>
          <p className="font-sans text-[10px] font-medium uppercase tracking-[0.26em] text-[#027559] dark:text-[#03bf93]">
            Direct Concierge
          </p>
          <h1 className="mt-2.5 font-serif text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[0.95] tracking-[-0.025em] text-zinc-950 dark:text-white">
            Contact.
          </h1>
          <p className="mt-4 max-w-md font-sans text-[13.5px] leading-relaxed text-zinc-600 sm:text-[15px] dark:text-neutral-400">
            Our studio and concierge team in Dhaka are ready to assist with sizing consultations,
            order inquiries, press, and private collection allocations.
          </p>

          {/* Studio Info Cards */}
          <div className="mt-8 space-y-3">
            <div className="flex items-start gap-3.5 rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-4 transition-colors duration-200 hover:border-[#027559]/60 hover:bg-black/[0.035] dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60 dark:hover:bg-white/[0.045]">
              <StoreIcon
                name="map-pin"
                size={18}
                className="mt-0.5 shrink-0 text-[#027559] dark:text-[#03bf93]"
              />
              <div>
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-950 dark:text-white">
                  Classified Studio &amp; HQ
                </p>
                <p className="mt-1 font-sans text-[13px] text-zinc-600 dark:text-neutral-400">
                  Gulshan Avenue, Dhaka 1212, Bangladesh
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-4 transition-colors duration-200 hover:border-[#027559]/60 hover:bg-black/[0.035] dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60 dark:hover:bg-white/[0.045]">
              <StoreIcon
                name="mail"
                size={18}
                className="mt-0.5 shrink-0 text-[#027559] dark:text-[#03bf93]"
              />
              <div>
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-950 dark:text-white">
                  Concierge &amp; Inquiries
                </p>
                <a
                  href="mailto:concierge@classified.style"
                  className="mt-1 inline-block font-sans text-[13px] font-medium text-zinc-900 underline-offset-4 transition-colors hover:text-[#027559] hover:underline dark:text-zinc-200 dark:hover:text-[#03bf93]"
                >
                  concierge@classified.style
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-4 transition-colors duration-200 hover:border-[#027559]/60 hover:bg-black/[0.035] dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60 dark:hover:bg-white/[0.045]">
              <StoreIcon
                name="clock"
                size={18}
                className="mt-0.5 shrink-0 text-[#027559] dark:text-[#03bf93]"
              />
              <div>
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-950 dark:text-white">
                  Studio Hours
                </p>
                <p className="mt-1 font-sans text-[13px] text-zinc-600 dark:text-neutral-400">
                  Saturday – Thursday · 10:00 AM – 8:00 PM BST
                </p>
              </div>
            </div>
          </div>

          {/* Socials + Quick Links */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#DEDCD5] pt-6 dark:border-white/12">
            <div>
              <p className="font-sans text-[9.5px] font-medium uppercase tracking-[0.22em] text-zinc-500 dark:text-neutral-500">
                Follow the Movement
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                {[
                  { href: "https://instagram.com", icon: "instagram" as const, label: "Instagram" },
                  { href: "https://tiktok.com", icon: "tiktok" as const, label: "TikTok" },
                  { href: "https://youtube.com", icon: "youtube" as const, label: "YouTube" },
                ].map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DEDCD5] text-zinc-700 transition-colors duration-150 hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-zinc-300 dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
                  >
                    <StoreIcon name={social.icon} size={17} />
                  </a>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/size-guide/"
                className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#027559] underline-offset-4 transition-colors hover:underline dark:text-[#03bf93]"
              >
                Size guide →
              </Link>
              <Link
                href="/faq/"
                className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-600 underline-offset-4 transition-colors hover:text-[#027559] hover:underline dark:text-neutral-400 dark:hover:text-[#03bf93]"
              >
                FAQs →
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Editorial Message Form */}
        <div className="rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-5 sm:p-8 dark:border-white/12 dark:bg-[#141414]">
          <div className="border-b border-[#DEDCD5] pb-5 dark:border-white/12">
            <h2 className="font-serif text-[clamp(1.65rem,3vw,2.1rem)] font-semibold leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
              Send a message.
            </h2>
            <p className="mt-2 font-sans text-[12.5px] text-zinc-500 dark:text-neutral-400">
              Select a topic below — our concierge responds within 24 business hours.
            </p>
          </div>

          {submitted ? (
            <div className="mt-6 rounded-xl border border-[#027559]/35 bg-[#027559]/[0.07] p-7 text-center dark:border-[#03bf93]/35 dark:bg-[#03bf93]/[0.08]">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full !bg-[#027559] !text-white dark:!bg-[#03bf93] dark:!text-black">
                <StoreIcon name="check" size={20} />
              </div>
              <h3 className="mt-4 font-serif text-[1.5rem] font-semibold leading-tight text-zinc-950 dark:text-white">
                Message received.
              </h3>
              <p className="mx-auto mt-2 max-w-sm font-sans text-[13px] leading-relaxed text-zinc-600 dark:text-neutral-300">
                Thank you for connecting with Classified. This preview form recorded your{" "}
                <span className="font-medium text-zinc-950 dark:text-white">{subject}</span> note
                locally.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-zinc-900/25 px-5 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-900 transition-colors hover:border-black hover:!bg-black hover:!text-white dark:border-white/25 dark:text-white dark:hover:border-white dark:hover:!bg-white dark:hover:!text-black"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600 dark:text-neutral-400">
                  Inquiry Topic
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {CONTACT_TOPICS.map((topic) => {
                    const active = subject === topic;
                    return (
                      <button
                        key={topic}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSubject(topic)}
                        className={`cursor-pointer rounded-lg px-3 py-2 font-sans text-[11px] font-semibold tracking-[0.02em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93] ${
                          active
                            ? "!bg-black !text-white hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
                            : "bg-zinc-200/70 text-zinc-700 hover:bg-zinc-300/75 hover:text-zinc-950 dark:bg-white/10 dark:text-neutral-300 dark:hover:bg-white/15 dark:hover:text-white"
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600 dark:text-neutral-400">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Rashid Shahriyar"
                    className="mt-1.5 block min-h-11 w-full !rounded-xl border border-[#DEDCD5] bg-white/85 px-3.5 font-sans text-[13px] text-zinc-950 placeholder:text-zinc-400 outline-none transition-colors focus:border-[#027559] focus:ring-2 focus:ring-[#027559]/15 dark:border-white/15 dark:bg-black/45 dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-[#03bf93] dark:focus:ring-[#03bf93]/20"
                  />
                </label>
                <label className="block">
                  <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600 dark:text-neutral-400">
                    Email Address
                  </span>
                  <input
                    type="email"
                    required
                    placeholder="rashid@example.com"
                    className="mt-1.5 block min-h-11 w-full !rounded-xl border border-[#DEDCD5] bg-white/85 px-3.5 font-sans text-[13px] text-zinc-950 placeholder:text-zinc-400 outline-none transition-colors focus:border-[#027559] focus:ring-2 focus:ring-[#027559]/15 dark:border-white/15 dark:bg-black/45 dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-[#03bf93] dark:focus:ring-[#03bf93]/20"
                  />
                </label>
              </div>

              <label className="block">
                <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600 dark:text-neutral-400">
                  Phone Number{" "}
                  <span className="font-normal normal-case tracking-normal text-zinc-400 dark:text-neutral-500">
                    (optional)
                  </span>
                </span>
                <input
                  type="tel"
                  placeholder="+880 1700 000000"
                  className="mt-1.5 block min-h-11 w-full !rounded-xl border border-[#DEDCD5] bg-white/85 px-3.5 font-sans text-[13px] text-zinc-950 placeholder:text-zinc-400 outline-none transition-colors focus:border-[#027559] focus:ring-2 focus:ring-[#027559]/15 dark:border-white/15 dark:bg-black/45 dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-[#03bf93] dark:focus:ring-[#03bf93]/20"
                />
              </label>

              <label className="block">
                <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600 dark:text-neutral-400">
                  Message
                </span>
                <textarea
                  rows={5}
                  required
                  placeholder="How can we assist you with Classified.?"
                  className="mt-1.5 block w-full resize-y !rounded-xl border border-[#DEDCD5] bg-white/85 px-3.5 py-3 font-sans text-[13px] text-zinc-950 placeholder:text-zinc-400 outline-none transition-colors focus:border-[#027559] focus:ring-2 focus:ring-[#027559]/15 dark:border-white/15 dark:bg-black/45 dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-[#03bf93] dark:focus:ring-[#03bf93]/20"
                />
              </label>

              <div className="pt-1">
                <button
                  type="submit"
                  className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl !bg-black px-5 font-sans text-[12px] font-semibold uppercase tracking-[0.18em] !text-white transition-colors hover:!bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F2] dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200 dark:focus-visible:ring-[#03bf93] dark:focus-visible:ring-offset-[#141414]"
                >
                  <span>Submit Inquiry</span>
                  <StoreIcon name="arrow-right" size={16} />
                </button>
                <p className="mt-2.5 text-center font-sans text-[11px] text-zinc-500 dark:text-neutral-500">
                  Preview form — submissions are not wired to a live inbox yet.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// LEGAL / PRIVACY & TERMS
// ---------------------------------------------------------------------------
export function LegalPage({ type }: { type: "privacy" | "terms" }) {
  const isPrivacy = type === "privacy";

  const sections = isPrivacy
    ? [
        {
          index: "01",
          title: "Information We Collect",
          body: "Classified collects personal information you provide when placing an order, subscribing to our Inner Circle, or contacting our concierge. This includes your name, shipping address, email address, phone number, and payment preferences.",
        },
        {
          index: "02",
          title: "How We Use Your Data",
          body: "Your data is exclusively utilized to process and fulfill garment allocations, arrange doorstep delivery across Bangladesh and internationally, send drop notification codes, and provide tailored concierge support. We never sell your personal information.",
        },
        {
          index: "03",
          title: "Payment Security",
          body: "All digital transactions are encrypted via PCI-DSS compliant payment gateways. Card numbers and financial credentials are processed through tokenized banking infrastructure and are never stored on Classified servers.",
        },
      ]
    : [
        {
          index: "01",
          title: "Drop Allocations & Orders",
          body: "All orders are subject to acceptance and availability. Due to small-batch drop mechanics, items in your cart are not reserved until checkout completion and payment authorization. Classified reserves the right to cancel suspected bot or bulk reseller orders.",
        },
        {
          index: "02",
          title: "Pricing & Currency",
          body: "All prices on Classified are listed in Bangladeshi Taka (BDT) and include standard value-added taxes where applicable. International orders are billed in equivalent currency at prevailing spot exchange rates.",
        },
        {
          index: "03",
          title: "Intellectual Property",
          body: 'The Classified brand name, C logo emblem, "NOT FOR EVERYONE" trademark, garment cuts, and visual lookbooks are the exclusive intellectual property of Classified. Unauthorized reproduction or resale infringement will be legally pursued.',
        },
      ];

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-12 lg:pb-24 lg:pt-14">
      <Link
        href="/shop/"
        className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-600 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93]"
      >
        <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
          ←
        </span>
        <span>Back to Shop</span>
      </Link>

      <div className="mt-6 border-b border-[#DEDCD5] pb-8 sm:mt-8 dark:border-white/12">
        <p className="font-sans text-[10px] font-medium uppercase tracking-[0.26em] text-[#027559] dark:text-[#03bf93]">
          Legal Governance
        </p>
        <h1 className="mt-2.5 font-serif text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[0.95] tracking-[-0.025em] text-zinc-950 dark:text-white">
          {isPrivacy ? "Privacy policy." : "Terms & conditions."}
        </h1>
        <p className="mt-4 font-sans text-[12px] uppercase tracking-[0.14em] text-zinc-500 dark:text-neutral-500">
          Last updated: November 2026 · Classified. Fashion House Ltd.
        </p>
      </div>

      <div className="mt-8 space-y-4">
        {sections.map((section) => (
          <section
            key={section.index}
            className="rounded-2xl border border-[#DEDCD5] bg-black/[0.02] p-6 transition-colors duration-200 hover:border-[#027559]/50 sm:p-7 dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/50"
          >
            <span className="font-sans text-[10px] font-semibold tracking-[0.18em] text-[#027559] tabular-nums dark:text-[#03bf93]">
              {section.index}
            </span>
            <h2 className="mt-1.5 font-serif text-[1.5rem] font-semibold leading-tight text-zinc-950 dark:text-white">
              {section.title}
            </h2>
            <p className="mt-2.5 font-sans text-[13.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
              {section.body}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#DEDCD5] pt-8 dark:border-white/12">
        <Link
          href={isPrivacy ? "/terms/" : "/privacy/"}
          className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#027559] underline-offset-4 transition-colors hover:underline dark:text-[#03bf93]"
        >
          {isPrivacy ? "View Terms & Conditions →" : "View Privacy Policy →"}
        </Link>
        <Link
          href="/contact/"
          className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-600 underline-offset-4 transition-colors hover:text-[#027559] hover:underline dark:text-neutral-400 dark:hover:text-[#03bf93]"
        >
          Questions? Contact us →
        </Link>
      </div>
    </div>
  );
}
