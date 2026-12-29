"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { formatCurrencyPrice, useCurrency } from "../currency";
import { formatBDT, getDiscountPercent, type StoreProduct } from "../data/catalog";
import { StoreIcon } from "./store-icon";

const EMPTY_SUGGESTIONS = ["Tee", "Hoodie", "Pants", "Add-Ons"];
const FREE_DELIVERY_THRESHOLD_BDT = 5000;
const BAG_QUICK_CATEGORIES = [
  { label: "Upperwear", href: "/categories/upperwear/" },
  { label: "Warmwear", href: "/categories/warmwear/" },
  { label: "Bottomwear", href: "/categories/bottomwear/" },
  { label: "Footwear", href: "/categories/footwear/" },
  { label: "Add-Ons", href: "/categories/add-ons/" },
] as const;

type SearchResultsDropdownProps = {
  phase: "open" | "closing";
  query: string;
  products: StoreProduct[];
  totalMatches?: number;
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onQuickView: (product: StoreProduct) => void;
  onSelectSuggestion: (term: string) => void;
};

/**
 * Borderless frosted glass search results dropdown anchored directly underneath
 * the expanded header search bar, with keyboard navigation and zero-dead-end empty state.
 */
export function SearchResultsDropdown({
  phase,
  query,
  products,
  totalMatches,
  activeIndex,
  onActiveIndexChange,
  onQuickView,
  onSelectSuggestion,
}: SearchResultsDropdownProps) {
  const isClosing = phase === "closing";
  const trimmed = query.trim();
  if (!trimmed) return null;

  const visibleProducts = products.slice(0, 4);
  const cols = visibleProducts.length === 0 ? 0 : Math.min(visibleProducts.length, 4);
  const isDenseMobileRow = cols >= 3;
  const countLabel =
    totalMatches && totalMatches > visibleProducts.length
      ? `Showing ${visibleProducts.length} of ${totalMatches}`
      : `${visibleProducts.length} ${visibleProducts.length === 1 ? "piece" : "pieces"} found`;
  const gridClass =
    cols === 1
      ? "mx-auto grid max-w-[164px] grid-cols-1 gap-2"
      : cols === 2
        ? "grid grid-cols-2 gap-2"
        : cols === 3
          ? "grid grid-cols-3 gap-1.5 sm:gap-2"
          : "grid grid-cols-4 gap-1.5 sm:gap-2";

  return (
    <div
      data-cols={cols}
      className={`store-search-dropdown-wrap ${
        isClosing ? "search-dropdown-out pointer-events-none" : "search-dropdown-in"
      }`}
    >
      <div className="store-search-dropdown-panel overflow-hidden">
        <div className="scrollbar-hide max-h-[min(74dvh,540px)] overflow-y-auto p-2 sm:p-3">
          {visibleProducts.length ? (
            <>
              <div className="flex items-center justify-between px-1 pb-2">
                <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                  {countLabel}
                </p>
                {visibleProducts.length === 1 || activeIndex >= 0 ? (
                  <span className="hidden text-[9px] uppercase tracking-[0.16em] text-zinc-400 sm:inline">
                    Enter to view
                  </span>
                ) : null}
              </div>
              <ul className={gridClass}>
                {visibleProducts.map((product, index) => {
                  const isActive = index === activeIndex;
                  const discountPercent = getDiscountPercent(product.price, product.originalPrice);
                  const badgeLabel = product.dropBadge ?? (product.comingSoon ? "Coming Soon" : product.label);

                  return (
                    <li key={product.id} className="min-w-0">
                      <button
                        type="button"
                        onMouseEnter={() => onActiveIndexChange(index)}
                        onClick={() => onQuickView(product)}
                        className={`card-green-hover group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-xl border bg-[#0e0e0e]/90 text-left transition-all duration-200 ${
                          isActive ? "border-white/50 ring-1 ring-white/25" : "border-[#262626]"
                        }`}
                      >
                        {/* Compact Portrait Media matching Latest Drops */}
                        <div className="p-1 pb-0">
                          <div className="relative aspect-[7/8] w-full overflow-hidden rounded-lg bg-[#161616]">
                            <Image
                              src={product.image}
                              alt=""
                              fill
                              unoptimized
                              sizes="160px"
                              className="rounded-lg object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.035]"
                            />
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-t from-black/25 via-transparent to-black/10"
                            />
                            {badgeLabel ? (
                              <span
                                className={`pointer-events-none absolute left-1.5 top-1.5 rounded border border-white/15 bg-[#080808]/85 px-1.5 py-0.5 text-[6.5px] font-bold uppercase tracking-[0.08em] text-[#f5f5f5] backdrop-blur-sm ${
                                  isDenseMobileRow ? "hidden sm:inline-block" : ""
                                }`}
                              >
                                {badgeLabel}
                              </span>
                            ) : null}
                          </div>
                        </div>

                        {/* Product Details (without Add to Cart bar) */}
                        <div className="flex flex-1 flex-col px-1.5 pb-2 pt-1.5">
                          <h3
                            className={
                              isDenseMobileRow
                                ? "line-clamp-2 text-[7.5px] font-extrabold uppercase leading-[1.2] tracking-[0.01em] !text-[#f5f5f5] sm:truncate sm:text-[9.5px] sm:leading-normal sm:tracking-[0.03em]"
                                : "truncate text-[9.5px] font-extrabold uppercase tracking-[0.03em] !text-[#f5f5f5]"
                            }
                          >
                            {product.name}
                          </h3>
                          <p
                            className={`mt-0.5 truncate text-[9px] text-[#8f8f8f] ${
                              isDenseMobileRow ? "hidden sm:block" : ""
                            }`}
                          >
                            {product.categoryLabel ?? product.tagline ?? "Streetwear Essential"}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-1 gap-y-0.5">
                            {product.comingSoon ? (
                              <>
                                <span
                                  className={`font-bold text-[#d4d4d4] ${
                                    isDenseMobileRow ? "text-[8.5px] sm:text-[10px]" : "text-[10px]"
                                  }`}
                                >
                                  Coming Soon
                                </span>
                                <span
                                  className={`rounded border border-[#333] bg-[#161616] px-1 py-0.5 text-[6.5px] font-bold uppercase tracking-wider text-[#9a9a9a] ${
                                    isDenseMobileRow ? "hidden sm:inline-block" : ""
                                  }`}
                                >
                                  Drop 01
                                </span>
                              </>
                            ) : (
                              <>
                                <span
                                  className={`font-bold tracking-tight text-white ${
                                    isDenseMobileRow ? "text-[9px] sm:text-[10px]" : "text-[10px]"
                                  }`}
                                >
                                  {formatBDT(product.price ?? 0)}
                                </span>
                                {product.originalPrice ? (
                                  <span
                                    className={`text-[9px] text-[#737373] line-through ${
                                      isDenseMobileRow ? "hidden sm:inline-block" : ""
                                    }`}
                                  >
                                    {formatBDT(product.originalPrice)}
                                  </span>
                                ) : null}
                                {discountPercent ? (
                                  <span
                                    className={`rounded bg-[#03bf93] px-1 py-0.5 text-[6.5px] font-extrabold uppercase tracking-wide text-[#080808] ${
                                      isDenseMobileRow ? "hidden sm:inline-block" : ""
                                    }`}
                                  >
                                    {discountPercent}% OFF
                                  </span>
                                ) : null}
                              </>
                            )}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <div className="flex flex-col items-center px-3 py-5 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.08] text-zinc-300">
                <StoreIcon name="search" size={16} />
              </span>
              <p className="mt-3 text-xs font-medium text-white">
                No pieces matching &ldquo;{trimmed}&rdquo;
              </p>
              <p className="mt-1 text-[11px] text-zinc-400">
                Try another keyword or explore a category
              </p>
              <div className="mt-3.5 flex flex-wrap justify-center gap-1.5">
                {EMPTY_SUGGESTIONS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => onSelectSuggestion(term)}
                    className="store-glass-chip rounded-full px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-zinc-200"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export type CartLine = {
  product: StoreProduct;
  size: string;
  quantity: number;
};

type CartDrawerProps = {
  lines: CartLine[];
  onClose: () => void;
  onQuantityChange: (productId: string, size: string, change: number) => void;
  onRemoveItem?: (productId: string, size: string) => void;
  onClearCart?: () => void;
};

export function CartDrawer({
  lines,
  onClose,
  onQuantityChange,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const currency = useCurrency();
  const [checkoutNoticeVisible, setCheckoutNoticeVisible] = useState(false);
  const itemCount = lines.reduce((total, line) => total + line.quantity, 0);
  const subtotalBDT = lines.reduce(
    (total, line) => total + (line.product.price ?? 0) * line.quantity,
    0,
  );
  const compareAtBDT = lines.reduce(
    (total, line) =>
      total + (line.product.originalPrice && line.product.price && line.product.originalPrice > line.product.price
        ? line.product.originalPrice
        : (line.product.price ?? 0)) * line.quantity,
    0,
  );
  const savingsBDT = Math.max(0, compareAtBDT - subtotalBDT);
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD_BDT - subtotalBDT);
  const freeDeliveryUnlocked = subtotalBDT >= FREE_DELIVERY_THRESHOLD_BDT;
  const freeDeliveryPct = Math.min(100, Math.round((subtotalBDT / FREE_DELIVERY_THRESHOLD_BDT) * 100));

  const handleRemove = (productId: string, size: string, quantity: number) => {
    if (onRemoveItem) {
      onRemoveItem(productId, size);
      return;
    }
    onQuantityChange(productId, size, -quantity);
  };

  const itemSummary = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;

  return (
    <OverlayFrame
      title="Bag"
      titleMeta={itemSummary}
      headerAction={
        lines.length > 0 && onClearCart ? (
          <button
            type="button"
            onClick={onClearCart}
            className="cursor-pointer rounded-md px-2 py-1 font-sans text-[11px] font-medium text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:ring-[#03bf93]"
          >
            Clear
          </button>
        ) : null
      }
      onClose={onClose}
      align="right"
    >
      {lines.length ? (
        <>
          {/* Striped Free-Delivery Milestone Track */}
          <div className="shrink-0 border-b border-zinc-200/90 bg-white px-4 pb-3.5 pt-3.5 dark:border-[#1f1f1f] dark:bg-[#0e0e0e] sm:px-5">
            <p className="text-center font-sans text-[13px] font-medium leading-snug text-zinc-900 dark:text-zinc-100">
              {freeDeliveryUnlocked ? (
                <span className="inline-flex items-center justify-center gap-1.5 font-semibold text-[#027559] dark:text-[#03bf93]">
                  <StoreIcon name="check" size={14} />
                  <span>Free Delivery unlocked!</span>
                </span>
              ) : (
                <>
                  You&apos;re{" "}
                  <strong className="font-bold text-zinc-950 tabular-nums dark:text-white">
                    {formatCurrencyPrice(remainingForFreeDelivery, currency)}
                  </strong>{" "}
                  away from{" "}
                  <strong className="font-bold text-[#027559] dark:text-[#03bf93]">
                    Free Delivery
                  </strong>
                </>
              )}
            </p>

            <div className="relative mt-3.5 px-1">
              <div
                role="progressbar"
                aria-label="Free delivery progress"
                aria-valuenow={freeDeliveryPct}
                aria-valuemin={0}
                aria-valuemax={100}
                className="relative h-2 w-full overflow-hidden rounded-full bg-zinc-200/90 dark:bg-[#242424]"
              >
                <div
                  className="bag-progress-stripes h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none"
                  style={{ width: `${freeDeliveryPct}%` }}
                />
              </div>

              {/* Milestone node anchored at the right edge of the track */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute -top-2 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 shadow-sm transition-colors duration-200 ${
                  freeDeliveryUnlocked
                    ? "border-[#027559] bg-[#027559] text-white dark:border-[#03bf93] dark:bg-[#03bf93] dark:text-[#061410]"
                    : "border-[#027559] bg-white text-[#027559] dark:border-[#03bf93] dark:bg-[#141414] dark:text-[#03bf93]"
                }`}
              >
                <StoreIcon name={freeDeliveryUnlocked ? "check" : "box"} size={12} />
              </span>

              <div className="mt-2.5 flex items-center justify-between gap-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-zinc-500 dark:text-neutral-400">
                <span className="tabular-nums">{formatCurrencyPrice(subtotalBDT, currency)}</span>
                <span
                  className={
                    freeDeliveryUnlocked
                      ? "font-semibold text-[#027559] dark:text-[#03bf93]"
                      : "tabular-nums"
                  }
                >
                  Free delivery · {formatCurrencyPrice(FREE_DELIVERY_THRESHOLD_BDT, currency)}
                </span>
              </div>
            </div>
          </div>

          {/* Scrollable Card-Based Bag Lines */}
          <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto px-4 py-3.5 sm:px-5 sm:py-4">
            <ul className="space-y-3">
              {lines.map((line) => {
                const unitPrice = line.product.price ?? 0;
                const lineTotal = unitPrice * line.quantity;
                const compareUnitPrice =
                  line.product.originalPrice && line.product.originalPrice > unitPrice
                    ? line.product.originalPrice
                    : unitPrice;
                const lineCompareTotal = compareUnitPrice * line.quantity;
                const lineSavings = Math.max(0, lineCompareTotal - lineTotal);
                const hasDiscount = lineSavings > 0;

                return (
                  <li
                    key={`${line.product.id}-${line.size}`}
                    className="flex gap-3 rounded-2xl border border-zinc-200/90 bg-white p-3 transition-colors duration-150 hover:border-zinc-300 dark:border-[#242424] dark:bg-[#141414] dark:hover:border-[#333333] sm:gap-3.5 sm:p-3.5"
                  >
                    <Link
                      href={`/product/${line.product.id}/`}
                      onClick={onClose}
                      className="group/thumb relative aspect-[4/5] w-[76px] shrink-0 self-start overflow-hidden rounded-xl border border-zinc-200/70 bg-[#eceae3] dark:border-[#242424] dark:bg-[#1c1c1c] sm:w-[84px]"
                    >
                      <Image
                        src={line.product.image}
                        alt={line.product.imageAlt}
                        fill
                        unoptimized
                        sizes="84px"
                        className="object-cover transition-transform duration-200 ease-out group-hover/thumb:scale-[1.04] motion-reduce:transition-none"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5">
                      {/* Top row: Title + Meta on left, Remove button on right */}
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/product/${line.product.id}/`}
                            onClick={onClose}
                            className="line-clamp-2 font-sans text-[13.5px] font-semibold leading-snug text-zinc-950 transition-colors hover:text-[#027559] dark:text-white dark:hover:text-[#03bf93]"
                          >
                            {line.product.name}
                          </Link>
                          <div className="mt-1 space-y-0.5 font-sans text-[11.5px] leading-snug text-zinc-500 dark:text-neutral-400">
                            {line.product.categoryLabel ? (
                              <p className="truncate">{line.product.categoryLabel}</p>
                            ) : null}
                            <p>Size: {line.size}</p>
                            {line.quantity > 1 ? (
                              <p className="text-[11px] tabular-nums text-zinc-400 dark:text-neutral-500">
                                {formatCurrencyPrice(unitPrice, currency)} each
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemove(line.product.id, line.size, line.quantity)}
                          aria-label={`Remove ${line.product.name}`}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 font-sans text-[9.5px] font-bold uppercase tracking-[0.07em] text-zinc-800 transition-colors duration-150 hover:border-zinc-950 hover:!bg-black hover:!text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:border-[#333333] dark:bg-[#1a1a1a] dark:text-neutral-200 dark:hover:border-white dark:hover:!bg-white dark:hover:!text-black dark:focus-visible:ring-[#03bf93]"
                        >
                          <StoreIcon name="trash" size={11} />
                          <span>Remove</span>
                        </button>
                      </div>

                      {/* Bottom row: Square Qty Stepper on left, Price + Savings on right */}
                      <div className="flex items-end justify-between gap-2 pt-0.5">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-label={`Decrease ${line.product.name} quantity`}
                            onClick={() => onQuantityChange(line.product.id, line.size, -1)}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-zinc-200/85 text-zinc-700 transition-colors duration-150 hover:bg-zinc-300 hover:text-zinc-950 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:bg-[#2a2a2a] dark:text-neutral-200 dark:hover:bg-[#3a3a3a] dark:hover:text-white dark:focus-visible:ring-[#03bf93]"
                          >
                            <StoreIcon name="minus" size={12} />
                          </button>
                          <span
                            aria-label={`Quantity ${line.quantity}`}
                            className="min-w-[20px] text-center font-sans text-[12px] font-semibold text-zinc-950 tabular-nums dark:text-white"
                          >
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${line.product.name} quantity`}
                            onClick={() => onQuantityChange(line.product.id, line.size, 1)}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md !bg-black !text-white transition-colors duration-150 hover:!bg-zinc-800 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200 dark:focus-visible:ring-[#03bf93]"
                          >
                            <StoreIcon name="plus" size={12} />
                          </button>
                        </div>

                        <div className="min-w-0 text-right leading-tight">
                          {hasDiscount ? (
                            <p className="text-[11px] text-zinc-400 line-through tabular-nums dark:text-neutral-500">
                              {formatCurrencyPrice(lineCompareTotal, currency)}
                            </p>
                          ) : null}
                          <p className="font-sans text-[13.5px] font-bold text-zinc-950 tabular-nums dark:text-white">
                            {formatCurrencyPrice(lineTotal, currency)}
                          </p>
                          {hasDiscount ? (
                            <p className="mt-0.5 text-[10.5px] font-semibold text-[#027559] tabular-nums dark:text-[#03bf93]">
                              (You save {formatCurrencyPrice(lineSavings, currency)})
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Pinned Summary & Footer */}
          <div className="shrink-0 border-t border-zinc-200 bg-white px-4 pb-[max(1.1rem,env(safe-area-inset-bottom))] pt-3.5 dark:border-[#1f1f1f] dark:bg-[#0e0e0e] sm:px-5">
            <div className="space-y-1.5">
              {savingsBDT > 0 ? (
                <div className="flex items-center justify-between gap-3 text-[13px]">
                  <span className="font-sans text-zinc-600 dark:text-neutral-400">Savings</span>
                  <span className="font-sans font-bold text-[#027559] tabular-nums dark:text-[#03bf93]">
                    −{formatCurrencyPrice(savingsBDT, currency)}
                  </span>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-3 text-[13px]">
                <span className="font-sans text-zinc-600 dark:text-neutral-400">Delivery</span>
                <span
                  className={
                    freeDeliveryUnlocked
                      ? "font-sans font-semibold text-[#027559] dark:text-[#03bf93]"
                      : "font-sans text-[12px] text-zinc-500 dark:text-neutral-400"
                  }
                >
                  {freeDeliveryUnlocked ? "Free" : "At checkout"}
                </span>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pt-1">
                <span className="font-sans text-[18px] font-bold tracking-tight text-zinc-950 dark:text-white">
                  Subtotal
                </span>
                <div className="flex items-baseline gap-2">
                  {savingsBDT > 0 ? (
                    <span className="font-sans text-[14.5px] text-zinc-400 line-through tabular-nums dark:text-neutral-500">
                      {formatCurrencyPrice(compareAtBDT, currency)}
                    </span>
                  ) : null}
                  <span className="font-sans text-[18px] font-bold tracking-tight text-zinc-950 tabular-nums dark:text-white">
                    {formatCurrencyPrice(subtotalBDT, currency)}
                  </span>
                </div>
              </div>

              {savingsBDT > 0 || freeDeliveryUnlocked ? (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="font-sans text-[11px] font-semibold text-zinc-900 dark:text-zinc-200">
                    Applied:
                  </span>
                  {savingsBDT > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-zinc-200/80 px-2 py-0.5 font-sans text-[10.5px] font-semibold text-zinc-900 tabular-nums dark:bg-[#222222] dark:text-zinc-100">
                      <StoreIcon name="tag" size={10} />
                      <span>
                        Drop pricing (−{formatCurrencyPrice(savingsBDT, currency)})
                      </span>
                    </span>
                  ) : null}
                  {freeDeliveryUnlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#027559]/10 px-2 py-0.5 font-sans text-[10.5px] font-semibold text-[#027559] dark:bg-[#03bf93]/15 dark:text-[#03bf93]">
                      <StoreIcon name="box" size={10} />
                      <span>Free delivery</span>
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => setCheckoutNoticeVisible(true)}
              className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center rounded-xl !bg-black px-5 font-sans text-[14px] font-semibold tracking-[0.02em] !text-white transition-colors duration-150 hover:!bg-zinc-800 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200 dark:focus-visible:ring-[#03bf93] dark:focus-visible:ring-offset-[#0e0e0e]"
            >
              <span>Check out</span>
            </button>
            {checkoutNoticeVisible ? (
              <p
                role="status"
                aria-live="polite"
                className="mt-2 text-center font-sans text-[11.5px] font-medium text-zinc-600 dark:text-neutral-400"
              >
                Checkout isn&apos;t live yet.
              </p>
            ) : null}
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-200 bg-white text-[#027559] shadow-sm dark:border-[#242424] dark:bg-[#141414] dark:text-[#03bf93]">
              <StoreIcon name="bag" size={24} />
            </span>
            <p className="mt-4 font-serif text-[26px] font-medium leading-tight text-zinc-950 dark:text-white">
              Your bag is empty.
            </p>
            <p className="mt-1.5 max-w-[260px] font-sans text-[13px] leading-relaxed text-zinc-600 dark:text-neutral-400">
              Explore Drop 01 silhouettes and save your size to your bag.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {BAG_QUICK_CATEGORIES.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className="inline-flex min-h-8 items-center rounded-full border border-zinc-300 bg-white px-3.5 py-1.5 font-sans text-[11px] font-medium text-zinc-800 transition-colors hover:border-[#027559] hover:text-[#027559] dark:border-[#2a2a2a] dark:bg-[#141414] dark:text-neutral-200 dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="shrink-0 border-t border-zinc-200 bg-white px-4 pb-[max(1.1rem,env(safe-area-inset-bottom))] pt-4 dark:border-[#1f1f1f] dark:bg-[#0e0e0e] sm:px-5">
            <Link
              href="/shop/"
              onClick={onClose}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl !bg-black px-5 font-sans text-[14px] font-semibold tracking-[0.02em] !text-white transition-colors duration-150 hover:!bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200 dark:focus-visible:ring-[#03bf93] dark:focus-visible:ring-offset-[#0e0e0e]"
            >
              <span>Shop all</span>
              <StoreIcon name="arrow-right" size={15} />
            </Link>
            <p className="mt-2.5 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-500 dark:text-neutral-500">
              Free delivery over {formatCurrencyPrice(FREE_DELIVERY_THRESHOLD_BDT, currency)}
            </p>
          </div>
        </>
      )}
    </OverlayFrame>
  );
}

type QuickViewProps = {
  product: StoreProduct;
  onClose: () => void;
  onAddToCart: (product: StoreProduct, size: string) => void;
};

export function QuickView({ product, onClose, onAddToCart }: QuickViewProps) {
  const [size, setSize] = useState("");
  const currency = useCurrency();

  return (
    <OverlayFrame title={product.name} onClose={onClose} align="center">
      <div className="grid gap-5 pt-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:items-center">
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[260px] overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-[#242424] dark:bg-[#1a1a1a] sm:max-w-none">
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            unoptimized
            sizes="(max-width: 639px) 65vw, 260px"
            className="object-cover"
          />
        </div>
        <div>
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#027559] dark:text-[#03bf93]">
            Classified. preview
          </p>
          <h3 className="mt-2 text-lg font-extrabold uppercase tracking-[0.03em] text-zinc-950 dark:text-white">
            {product.name}
          </h3>
          {product.comingSoon ? (
            <>
              <p className="mt-3 text-sm font-semibold text-zinc-700 dark:text-[#ccc]">Coming soon</p>
              <p className="mt-3 text-xs leading-5 text-zinc-600 dark:text-[#8c8c8c]">
                This piece is part of the upcoming preview collection and is not available to order.
              </p>
            </>
          ) : (
            <>
              <p className="mt-3 text-sm font-bold text-zinc-950 tabular-nums dark:text-[#eee]">
                {formatCurrencyPrice(product.price ?? 0, currency)}
              </p>
              <fieldset className="mt-6">
                <legend className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-zinc-600 dark:text-[#aaa]">
                  Select size
                </legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["S", "M", "L", "XL"].map((item) => (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={size === item}
                      onClick={() => setSize(item)}
                      className={`inline-flex min-h-10 min-w-[44px] cursor-pointer items-center justify-center rounded-md border text-[11px] font-semibold transition-colors ${
                        size === item
                          ? "border-zinc-950 bg-zinc-950 text-white dark:border-[#03bf93] dark:bg-[#03bf93] dark:text-[#051410]"
                          : "border-zinc-300 bg-white text-zinc-800 hover:border-zinc-950 dark:border-[#333] dark:bg-[#141414] dark:text-[#ccc] dark:hover:border-white dark:hover:text-white"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </fieldset>
            </>
          )}
          <button
            type="button"
            disabled={product.comingSoon || !size}
            onClick={() => onAddToCart(product, size)}
            className="mt-6 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-[#080808] dark:hover:bg-zinc-200"
          >
            {product.comingSoon ? "Coming soon" : "Add to bag"}
            {!product.comingSoon ? <StoreIcon name="bag" size={16} /> : null}
          </button>
          <p className="mt-3 text-[10px] leading-4 text-zinc-500 dark:text-[#777]">
            Preview only — no order or payment will be placed.
          </p>
        </div>
      </div>
    </OverlayFrame>
  );
}

function OverlayFrame({
  title,
  titleMeta,
  headerAction,
  onClose,
  align,
  children,
}: {
  title: string;
  titleMeta?: string;
  headerAction?: ReactNode;
  onClose: () => void;
  align: "top" | "right" | "center";
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    panelRef.current
      ?.querySelector<HTMLElement>('button:not([disabled]), input:not([disabled]), a[href]')
      ?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      returnFocus?.focus();
    };
  }, []);

  const isDrawer = align === "right";
  const wrapperClass = isDrawer
    ? "fixed inset-0 z-[80] flex items-stretch justify-end bg-black/55 p-0 backdrop-blur-[3px]"
    : align === "top"
      ? "fixed inset-0 z-[80] flex items-start justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-4"
      : "fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-4";
  const panelClass = isDrawer
    ? "bag-drawer-enter relative z-10 flex h-dvh w-full max-w-[460px] flex-col overflow-hidden border-l border-zinc-200 bg-[#ffffff] text-zinc-950 shadow-2xl dark:border-[#242424] dark:bg-[#0a0a0a] dark:text-[#f5f5f5]"
    : align === "top"
      ? "relative z-10 mt-14 flex max-h-[85dvh] w-full max-w-[700px] flex-col overflow-y-auto rounded-2xl border border-zinc-200 bg-[#ffffff] p-5 text-zinc-950 shadow-2xl dark:border-[#2a2a2a] dark:bg-[#101010] dark:text-white sm:mt-20 sm:p-7"
      : "relative z-10 flex max-h-[90dvh] w-full max-w-[760px] flex-col overflow-y-auto rounded-2xl border border-zinc-200 bg-[#ffffff] p-5 text-zinc-950 shadow-2xl dark:border-[#2a2a2a] dark:bg-[#101010] dark:text-white sm:p-7";

  return (
    <div className={wrapperClass}>
      <button type="button" aria-label="Close dialog" onClick={onClose} className="absolute inset-0 cursor-pointer" />
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={titleMeta ? `${title} · ${titleMeta}` : title}
        className={panelClass}
      >
        <div
          className={`relative flex shrink-0 items-center justify-between gap-3 border-b border-zinc-200 dark:border-[#1f1f1f] ${
            isDrawer ? "bg-white px-4 py-3.5 dark:bg-[#0e0e0e] sm:px-5" : "pb-4"
          }`}
        >
          {isDrawer ? (
            <div className="flex min-w-0 items-baseline gap-2">
              <h2 className="truncate font-serif text-[23px] font-medium leading-none tracking-[-0.01em] text-zinc-950 dark:text-white">
                {title}
              </h2>
              {titleMeta ? (
                <>
                  <span aria-hidden="true" className="text-zinc-300 dark:text-neutral-600">
                    ·
                  </span>
                  <span className="shrink-0 font-sans text-[13px] font-medium text-zinc-500 tabular-nums dark:text-neutral-400">
                    {titleMeta}
                  </span>
                </>
              ) : null}
            </div>
          ) : (
            <div className="flex min-w-0 items-baseline gap-2.5">
              <h2 className="truncate text-sm font-extrabold uppercase tracking-[0.06em] text-zinc-950 dark:text-white">
                {title}
              </h2>
            </div>
          )}
          <div className="flex shrink-0 items-center gap-2">
            {headerAction}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className={
                isDrawer
                  ? "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-200/70 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:ring-[#03bf93]"
                  : "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-zinc-300 text-zinc-700 transition-colors hover:border-zinc-950 hover:bg-zinc-950 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:border-[#2c2c2c] dark:text-neutral-300 dark:hover:border-white dark:hover:bg-white dark:hover:text-[#080808] dark:focus-visible:ring-[#03bf93]"
              }
            >
              <StoreIcon name="close" size={isDrawer ? 20 : 16} />
            </button>
          </div>
        </div>
        {children}
      </section>
    </div>
  );
}
