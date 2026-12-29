"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { StoreCategoryId } from "../data/catalog";
import {
  CARGO_BODY_ROWS,
  CARGO_GARMENT_ROWS,
  HOODIE_GARMENT_ROWS,
  TEE_GARMENT_ROWS,
  TOP_BODY_ROWS,
  formatSizeMeasure,
  formatSizeRange,
  type MeasureMode,
  type SizeUnit,
} from "../data/size-guide";
import { StoreIcon } from "./store-icon";

type GuideKind = "tees" | "hoodies" | "cargo" | "footwear" | "one-size";

function resolveGuideKind(
  category?: StoreCategoryId,
  directoryCategories?: string[],
): GuideKind {
  const dirCats = directoryCategories ?? [];
  if (dirCats.includes("footwear")) return "footwear";
  if (dirCats.includes("add-ons") || dirCats.includes("carrywear")) return "one-size";
  if (dirCats.includes("bottomwear") || category === "pants") return "cargo";
  if (dirCats.includes("warmwear") || dirCats.includes("outerwear") || category === "hoodies") {
    return "hoodies";
  }
  return "tees";
}

function getGuideLabel(kind: GuideKind, fallback?: string): string {
  switch (kind) {
    case "tees":
      return "Oversized Tees";
    case "hoodies":
      return "Hoodies & Outerwear";
    case "cargo":
      return "Pants & Bottomwear";
    case "footwear":
      return "Footwear";
    case "one-size":
      return fallback ?? "Accessories";
  }
}

export function SizeGuideModal({
  open,
  productCategory,
  directoryCategories,
  categoryLabel,
  onClose,
}: {
  open: boolean;
  productCategory?: StoreCategoryId;
  directoryCategories?: string[];
  categoryLabel?: string;
  onClose: () => void;
}) {
  const [unit, setUnit] = useState<SizeUnit>("in");
  const [mode, setMode] = useState<MeasureMode>("garment");

  const guideKind = resolveGuideKind(productCategory, directoryCategories);
  const guideLabel = getGuideLabel(guideKind, categoryLabel);
  const isApparelGuide = guideKind === "tees" || guideKind === "hoodies" || guideKind === "cargo";

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose, open]);

  if (!open) return null;

  const formatMeasure = (val: number) => formatSizeMeasure(val, unit);
  const formatRange = (range: readonly [number, number]) => formatSizeRange(range, unit);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/65 p-3 backdrop-blur-md motion-safe:animate-[cb-backdrop-in_200ms_ease-out_both] sm:p-6"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="scrollbar-hide relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-[20px] border border-black/10 bg-[#F6F5F2] p-4 text-zinc-950 shadow-[0_24px_70px_rgba(0,0,0,0.35)] motion-safe:animate-[cb-modal-in_240ms_cubic-bezier(0.22,1,0.36,1)_both] sm:rounded-[24px] sm:p-7 dark:border-white/15 dark:bg-[#141414] dark:text-white dark:shadow-[0_24px_70px_rgba(0,0,0,0.7)]"
      >
        {/* Header — scoped strictly to this product's category */}
        <div className="flex items-start justify-between gap-3 border-b border-[#DEDCD5] pb-4 sm:gap-4 sm:pb-5 dark:border-white/12">
          <div className="min-w-0">
            <p className="font-sans text-[9.5px] font-medium uppercase tracking-[0.22em] text-[#027559] sm:text-[10px] sm:tracking-[0.26em] dark:text-[#03bf93]">
              Fit Consultation · {guideLabel}
            </p>
            <h2
              id="size-guide-modal-title"
              className="mt-1.5 font-serif text-[clamp(1.65rem,5vw,2.35rem)] font-semibold leading-none tracking-[-0.02em] text-zinc-950 dark:text-white"
            >
              Size guide.
            </h2>
            <p className="mt-2 max-w-lg font-sans text-[12px] leading-relaxed text-zinc-600 sm:mt-2.5 sm:text-[12.5px] dark:text-neutral-400">
              {guideKind === "footwear"
                ? "Classified footwear follows standard EU sizing (40–45). Take your regular EU size, or go one size up if you wear thick socks or prefer extra room."
                : guideKind === "one-size"
                  ? "This item is produced in one adjustable universal size designed to fit cleanly across everyday styling."
                  : "Classified pieces feature relaxed dropped shoulders, wide sleeves, and a structured boxy drape. Take your normal size for the intended oversized look, or size down for a closer cut."}
            </p>
          </div>

          <button
            type="button"
            aria-label="Close size guide"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-zinc-300 text-zinc-800 transition-colors duration-150 hover:border-black hover:!bg-black hover:!text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] sm:h-10 sm:w-10 dark:border-white/20 dark:text-white dark:hover:border-white dark:hover:!bg-white dark:hover:!text-black dark:focus-visible:ring-[#03bf93]"
          >
            <StoreIcon name="close" size={18} />
          </button>
        </div>

        {isApparelGuide ? (
          <>
            {/* Mode Switcher (Product Size / Size Guide) + Unit Toggle (IN / CM) */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 sm:mt-5 sm:gap-3">
              <div className="flex items-center gap-1 rounded-lg border border-[#DEDCD5] p-1 dark:border-white/15">
                <button
                  type="button"
                  onClick={() => setMode("garment")}
                  className={`cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors duration-150 sm:px-3.5 sm:text-[11px] sm:tracking-[0.08em] ${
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
                  className={`cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors duration-150 sm:px-3.5 sm:text-[11px] sm:tracking-[0.08em] ${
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
                    className={`cursor-pointer rounded-md px-2.5 py-1 font-sans text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors duration-150 sm:text-[10.5px] ${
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

            {/* Category-Specific Measurements Table (responsive, scrollbar-free) */}
            <div className="scrollbar-hide mt-4 overflow-x-auto rounded-xl border border-[#DEDCD5] sm:mt-5 dark:border-white/12">
              {mode === "garment" ? (
                guideKind === "cargo" ? (
                  <table className="w-full text-left font-sans text-[11px] sm:text-[13px]">
                    <thead className="border-b border-[#DEDCD5] bg-black/[0.03] text-[9px] font-semibold uppercase tracking-[0.08em] text-zinc-500 sm:text-[10px] sm:tracking-[0.12em] dark:border-white/12 dark:bg-white/[0.04] dark:text-neutral-400">
                      <tr>
                        <th className="px-2.5 py-2.5 sm:px-4 sm:py-3">Size</th>
                        <th className="px-2 py-2.5 sm:px-4 sm:py-3">Waist</th>
                        <th className="px-2 py-2.5 sm:px-4 sm:py-3">Inseam</th>
                        <th className="px-2 py-2.5 sm:px-4 sm:py-3">Thigh</th>
                        <th className="px-2.5 py-2.5 sm:px-4 sm:py-3">
                          <span className="sm:hidden">Hem</span>
                          <span className="hidden sm:inline">Leg Opening</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DEDCD5]/80 tabular-nums dark:divide-white/8">
                      {CARGO_GARMENT_ROWS.map((row) => (
                        <tr
                          key={row.size}
                          className="group transition-colors duration-150 hover:bg-black/[0.04] dark:hover:bg-white/[0.055]"
                        >
                          <td className="whitespace-nowrap px-2.5 py-2.5 font-semibold text-zinc-950 transition-colors duration-150 group-hover:text-[#027559] sm:px-4 sm:py-3 dark:text-white dark:group-hover:text-[#03bf93]">
                            <span className="sm:hidden">{row.size.split(" ")[0]}</span>
                            <span className="hidden sm:inline">{row.size}</span>
                          </td>
                          <td className="whitespace-nowrap px-2 py-2.5 text-zinc-700 sm:px-4 sm:py-3 dark:text-neutral-300">
                            {formatRange(row.waist)}
                          </td>
                          {row.rest.map((val, idx) => (
                            <td
                              key={idx}
                              className="whitespace-nowrap px-2 py-2.5 text-zinc-700 last:px-2.5 sm:px-4 sm:py-3 sm:last:px-4 dark:text-neutral-300"
                            >
                              {formatMeasure(val)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <table className="w-full text-left font-sans text-[11px] sm:text-[13px]">
                    <thead className="border-b border-[#DEDCD5] bg-black/[0.03] text-[9px] font-semibold uppercase tracking-[0.08em] text-zinc-500 sm:text-[10px] sm:tracking-[0.12em] dark:border-white/12 dark:bg-white/[0.04] dark:text-neutral-400">
                      <tr>
                        <th className="px-2.5 py-2.5 sm:px-4 sm:py-3">Size</th>
                        <th className="px-2 py-2.5 sm:px-4 sm:py-3">
                          <span className="sm:hidden">Chest</span>
                          <span className="hidden sm:inline">
                            {guideKind === "tees" ? "Chest (Pit to Pit)" : "Chest Width"}
                          </span>
                        </th>
                        <th className="px-2 py-2.5 sm:px-4 sm:py-3">
                          <span className="sm:hidden">Length</span>
                          <span className="hidden sm:inline">Body Length</span>
                        </th>
                        <th className="px-2 py-2.5 sm:px-4 sm:py-3">Shoulder</th>
                        <th className="px-2.5 py-2.5 sm:px-4 sm:py-3">Sleeve</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DEDCD5]/80 tabular-nums dark:divide-white/8">
                      {(guideKind === "tees" ? TEE_GARMENT_ROWS : HOODIE_GARMENT_ROWS).map(
                        (row) => (
                          <tr
                            key={row.size}
                            className="group transition-colors duration-150 hover:bg-black/[0.04] dark:hover:bg-white/[0.055]"
                          >
                            <td className="whitespace-nowrap px-2.5 py-2.5 font-semibold text-zinc-950 transition-colors duration-150 group-hover:text-[#027559] sm:px-4 sm:py-3 dark:text-white dark:group-hover:text-[#03bf93]">
                              <span className="sm:hidden">{row.size.split(" ")[0]}</span>
                              <span className="hidden sm:inline">{row.size}</span>
                            </td>
                            {row.values.map((val, idx) => (
                              <td
                                key={idx}
                                className="whitespace-nowrap px-2 py-2.5 text-zinc-700 last:px-2.5 sm:px-4 sm:py-3 sm:last:px-4 dark:text-neutral-300"
                              >
                                {formatMeasure(val)}
                              </td>
                            ))}
                          </tr>
                        ),
                      )}
                    </tbody>
                  </table>
                )
              ) : guideKind === "cargo" ? (
                <table className="w-full text-left font-sans text-[11.5px] sm:text-[13px]">
                  <thead className="border-b border-[#DEDCD5] bg-black/[0.03] text-[9.5px] font-semibold uppercase tracking-[0.1em] text-zinc-500 sm:text-[10px] sm:tracking-[0.12em] dark:border-white/12 dark:bg-white/[0.04] dark:text-neutral-400">
                    <tr>
                      <th className="px-3 py-2.5 sm:px-4 sm:py-3">Size</th>
                      <th className="px-3 py-2.5 sm:px-4 sm:py-3">
                        <span className="sm:hidden">Waist</span>
                        <span className="hidden sm:inline">Natural Waist</span>
                      </th>
                      <th className="px-3 py-2.5 sm:px-4 sm:py-3">Hip</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DEDCD5]/80 tabular-nums dark:divide-white/8">
                    {CARGO_BODY_ROWS.map((row) => (
                      <tr
                        key={row.size}
                        className="group transition-colors duration-150 hover:bg-black/[0.04] dark:hover:bg-white/[0.055]"
                      >
                        <td className="whitespace-nowrap px-3 py-2.5 font-semibold text-zinc-950 transition-colors duration-150 group-hover:text-[#027559] sm:px-4 sm:py-3 dark:text-white dark:group-hover:text-[#03bf93]">
                          {row.size}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-zinc-700 sm:px-4 sm:py-3 dark:text-neutral-300">
                          {formatRange(row.waist)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-zinc-700 sm:px-4 sm:py-3 dark:text-neutral-300">
                          {formatRange(row.hip)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left font-sans text-[11.5px] sm:text-[13px]">
                  <thead className="border-b border-[#DEDCD5] bg-black/[0.03] text-[9.5px] font-semibold uppercase tracking-[0.1em] text-zinc-500 sm:text-[10px] sm:tracking-[0.12em] dark:border-white/12 dark:bg-white/[0.04] dark:text-neutral-400">
                    <tr>
                      <th className="px-3 py-2.5 sm:px-4 sm:py-3">Size</th>
                      <th className="px-3 py-2.5 sm:px-4 sm:py-3">
                        <span className="sm:hidden">Chest</span>
                        <span className="hidden sm:inline">Body Chest</span>
                      </th>
                      <th className="px-3 py-2.5 sm:px-4 sm:py-3">
                        <span className="sm:hidden">Waist</span>
                        <span className="hidden sm:inline">Natural Waist</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DEDCD5]/80 tabular-nums dark:divide-white/8">
                    {TOP_BODY_ROWS.map((row) => (
                      <tr
                        key={row.size}
                        className="group transition-colors duration-150 hover:bg-black/[0.04] dark:hover:bg-white/[0.055]"
                      >
                        <td className="whitespace-nowrap px-3 py-2.5 font-semibold text-zinc-950 transition-colors duration-150 group-hover:text-[#027559] sm:px-4 sm:py-3 dark:text-white dark:group-hover:text-[#03bf93]">
                          {row.size}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-zinc-700 sm:px-4 sm:py-3 dark:text-neutral-300">
                          {formatRange(row.chest)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-zinc-700 sm:px-4 sm:py-3 dark:text-neutral-300">
                          {formatRange(row.waist)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Category-Matched Campaign Model Reference */}
            <div className="mt-4 grid gap-3 sm:mt-5 sm:grid-cols-2">
              {guideKind === "tees" ? (
                <div className="rounded-xl border border-[#DEDCD5] bg-black/[0.025] p-3.5 font-sans text-[12px] leading-relaxed text-zinc-600 transition-colors duration-200 hover:border-[#027559]/60 hover:bg-black/[0.04] sm:col-span-2 dark:border-white/10 dark:bg-white/[0.035] dark:text-neutral-400 dark:hover:border-[#03bf93]/60 dark:hover:bg-white/[0.055]">
                  <p className="font-semibold text-zinc-950 dark:text-white">Female Model</p>
                  <p>
                    5&apos;8&quot; (172 cm) · 54 kg — Wearing{" "}
                    <span className="font-medium text-zinc-900 dark:text-zinc-200">
                      Core Oversized Tee M
                    </span>
                  </p>
                </div>
              ) : guideKind === "hoodies" ? (
                <div className="rounded-xl border border-[#DEDCD5] bg-black/[0.025] p-3.5 font-sans text-[12px] leading-relaxed text-zinc-600 transition-colors duration-200 hover:border-[#027559]/60 hover:bg-black/[0.04] sm:col-span-2 dark:border-white/10 dark:bg-white/[0.035] dark:text-neutral-400 dark:hover:border-[#03bf93]/60 dark:hover:bg-white/[0.055]">
                  <p className="font-semibold text-zinc-950 dark:text-white">Male Model</p>
                  <p>
                    6&apos;1&quot; (185 cm) · 74 kg — Wearing{" "}
                    <span className="font-medium text-zinc-900 dark:text-zinc-200">
                      Signature Hoodie L
                    </span>
                  </p>
                </div>
              ) : (
                <>
                  <div className="rounded-xl border border-[#DEDCD5] bg-black/[0.025] p-3.5 font-sans text-[12px] leading-relaxed text-zinc-600 transition-colors duration-200 hover:border-[#027559]/60 hover:bg-black/[0.04] dark:border-white/10 dark:bg-white/[0.035] dark:text-neutral-400 dark:hover:border-[#03bf93]/60 dark:hover:bg-white/[0.055]">
                    <p className="font-semibold text-zinc-950 dark:text-white">Male Model</p>
                    <p>6&apos;1&quot; (185 cm) · 74 kg</p>
                    <p>
                      Wearing{" "}
                      <span className="font-medium text-zinc-900 dark:text-zinc-200">
                        Utility Cargo L
                      </span>
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#DEDCD5] bg-black/[0.025] p-3.5 font-sans text-[12px] leading-relaxed text-zinc-600 transition-colors duration-200 hover:border-[#027559]/60 hover:bg-black/[0.04] dark:border-white/10 dark:bg-white/[0.035] dark:text-neutral-400 dark:hover:border-[#03bf93]/60 dark:hover:bg-white/[0.055]">
                    <p className="font-semibold text-zinc-950 dark:text-white">Female Model</p>
                    <p>5&apos;8&quot; (172 cm) · 54 kg</p>
                    <p>
                      Wearing{" "}
                      <span className="font-medium text-zinc-900 dark:text-zinc-200">
                        Utility Cargo S
                      </span>
                    </p>
                  </div>
                </>
              )}
            </div>
          </>
        ) : null}

        {/* Footer */}
        <div className="mt-4 flex flex-nowrap items-center justify-between gap-3 border-t border-[#DEDCD5] pt-3.5 sm:mt-5 sm:pt-4 dark:border-white/12">
          <span className="min-w-0 truncate font-sans text-[10.5px] text-zinc-500 sm:text-[11px] dark:text-neutral-500">
            {!isApparelGuide
              ? "Reach out before ordering for sizing help."
              : mode === "body"
                ? "Body fit reference — chest, waist & hips."
                : "Measured flat, seam to seam."}
          </span>
          <Link
            href="/size-guide/"
            onClick={onClose}
            className="shrink-0 whitespace-nowrap font-sans text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#027559] underline-offset-4 transition-colors duration-150 hover:underline sm:text-[11px] dark:text-[#03bf93]"
          >
            Full guide →
          </Link>
        </div>
      </div>
    </div>
  );
}
