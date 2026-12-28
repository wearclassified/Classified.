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
  activeIndex,
  onActiveIndexChange,
  onQuickView,
  onSelectSuggestion,
}: SearchResultsDropdownProps) {
  const isClosing = phase === "closing";
  const trimmed = query.trim();
  const cols = products.length === 0 ? 0 : Math.min(products.length, 4);
  const isDenseMobileRow = cols >= 3;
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
          {products.length ? (
            <>
              <div className="flex items-center justify-between px-1 pb-2">
                <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-zinc-400">
                  {trimmed
                    ? `${products.length} ${products.length === 1 ? "piece" : "pieces"} found`
                    : "Featured pieces"}
                </p>
                {products.length === 1 || activeIndex >= 0 ? (
                  <span className="hidden text-[9px] uppercase tracking-[0.16em] text-zinc-400 sm:inline">
                    Enter to view
                  </span>
                ) : null}
              </div>
              <ul className={gridClass}>
                {products.map((product, index) => {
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
                                ? "line-clamp-2 text-[7.5px] font-extrabold uppercase leading-[1.2] tracking-[0.01em] text-[#f5f5f5] sm:truncate sm:text-[9.5px] sm:leading-normal sm:tracking-[0.03em]"
                                : "truncate text-[9.5px] font-extrabold uppercase tracking-[0.03em] text-[#f5f5f5]"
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

  return (
    <OverlayFrame
      title="Your Bag"
      titleBadge={String(itemCount).padStart(2, "0")}
      headerAction={
        lines.length > 0 && onClearCart ? (
          <button
            type="button"
            onClick={onClearCart}
            className="cursor-pointer font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 transition-colors hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-white dark:focus-visible:ring-[#03bf93]"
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
          {/* Free Delivery Progress */}
          <div className="shrink-0 border-b border-zinc-200 px-5 py-3.5 dark:border-[#1f1f1f] sm:px-6">
            <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
              {freeDeliveryUnlocked ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#027559] dark:text-[#03bf93]">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                  Free delivery unlocked
                </span>
              ) : (
                <span className="text-zinc-600 dark:text-neutral-300">
                  Add{" "}
                  <strong className="font-bold text-zinc-950 tabular-nums dark:text-white">
                    {formatCurrencyPrice(remainingForFreeDelivery, currency)}
                  </strong>{" "}
                  for free delivery
                </span>
              )}
              <span className="shrink-0 text-zinc-500 tabular-nums dark:text-neutral-400">
                {freeDeliveryPct}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Free delivery progress"
              aria-valuenow={freeDeliveryPct}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-2 h-1 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-[#222222]"
            >
              <div
                className="h-full rounded-full bg-[#027559] transition-[width] duration-300 ease-out motion-reduce:transition-none dark:bg-[#03bf93]"
                style={{ width: `${freeDeliveryPct}%` }}
              />
            </div>
          </div>

          {/* Scrollable Bag Lines */}
          <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto px-5 sm:px-6">
            <ul className="divide-y divide-zinc-200 dark:divide-[#1f1f1f]">
              {lines.map((line) => {
                const unitPrice = line.product.price ?? 0;
                const lineTotal = unitPrice * line.quantity;
                const hasDiscount = Boolean(
                  line.product.originalPrice && line.product.originalPrice > unitPrice,
                );

                return (
                  <li key={`${line.product.id}-${line.size}`} className="flex gap-3.5 py-4 sm:gap-4 sm:py-5">
                    <Link
                      href={`/product/${line.product.id}/`}
                      onClick={onClose}
                      className="relative aspect-[4/5] w-[76px] shrink-0 overflow-hidden rounded-lg border border-zinc-200/80 bg-zinc-100 dark:border-[#242424] dark:bg-[#161616] sm:w-[84px]"
                    >
                      <Image
                        src={line.product.image}
                        alt={line.product.imageAlt}
                        fill
                        unoptimized
                        sizes="84px"
                        className="object-cover transition-transform duration-300 hover:scale-[1.04] motion-reduce:transition-none"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${line.product.id}/`}
                          onClick={onClose}
                          className="line-clamp-2 text-xs font-extrabold uppercase leading-snug tracking-[0.03em] text-zinc-950 transition-colors hover:text-[#027559] dark:text-white dark:hover:text-[#03bf93]"
                        >
                          {line.product.name}
                        </Link>
                        <div className="shrink-0 text-right">
                          <p className="text-xs font-bold text-zinc-950 tabular-nums dark:text-white">
                            {formatCurrencyPrice(lineTotal, currency)}
                          </p>
                          {hasDiscount ? (
                            <p className="text-[10px] text-zinc-400 line-through tabular-nums dark:text-neutral-500">
                              {formatCurrencyPrice((line.product.originalPrice ?? 0) * line.quantity, currency)}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-zinc-500 dark:text-neutral-400">
                        <span>Size {line.size}</span>
                        {line.quantity > 1 ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {formatCurrencyPrice(unitPrice, currency)} each
                            </span>
                          </>
                        ) : null}
                      </div>

                      <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                        <div className="inline-flex items-center rounded-full border border-zinc-300 bg-white dark:border-[#2c2c2c] dark:bg-[#141414]">
                          <button
                            type="button"
                            aria-label={`Decrease ${line.product.name} quantity`}
                            onClick={() => onQuantityChange(line.product.id, line.size, -1)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-l-full text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:ring-[#03bf93]"
                          >
                            <StoreIcon name="minus" size={13} />
                          </button>
                          <span
                            aria-label={`Quantity ${line.quantity}`}
                            className="min-w-[26px] text-center font-mono text-[11px] font-bold text-zinc-950 tabular-nums dark:text-white"
                          >
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${line.product.name} quantity`}
                            onClick={() => onQuantityChange(line.product.id, line.size, 1)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-r-full text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:ring-[#03bf93]"
                          >
                            <StoreIcon name="plus" size={13} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemove(line.product.id, line.size, line.quantity)}
                          className="min-h-8 cursor-pointer font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-zinc-500 underline-offset-4 transition-colors hover:text-zinc-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-white dark:focus-visible:ring-[#03bf93]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Pinned Summary & Footer */}
          <div className="shrink-0 border-t border-zinc-200 bg-[#F6F5F2] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 dark:border-[#1f1f1f] dark:bg-[#0B0B0B] sm:px-6">
            <div className="space-y-1.5 text-xs">
              {savingsBDT > 0 ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#027559] dark:text-[#03bf93]">
                    Savings
                  </span>
                  <span className="font-semibold text-[#027559] tabular-nums dark:text-[#03bf93]">
                    −{formatCurrencyPrice(savingsBDT, currency)}
                  </span>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-neutral-400">
                  Delivery
                </span>
                <span
                  className={
                    freeDeliveryUnlocked
                      ? "font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#027559] dark:text-[#03bf93]"
                      : "text-[11px] text-zinc-600 dark:text-neutral-400"
                  }
                >
                  {freeDeliveryUnlocked ? "Free" : "At checkout"}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t border-zinc-200 pt-2.5 dark:border-[#1f1f1f]">
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-zinc-950 dark:text-white">
                  Subtotal
                </span>
                <span className="text-base font-extrabold tracking-tight text-zinc-950 tabular-nums dark:text-white">
                  {formatCurrencyPrice(subtotalBDT, currency)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-4 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F2] dark:bg-white dark:text-[#080808] dark:hover:bg-zinc-200 dark:focus-visible:ring-[#03bf93] dark:focus-visible:ring-offset-[#0B0B0B]"
            >
              <span>Continue exploring</span>
              <StoreIcon name="arrow-right" size={15} />
            </button>
            <p className="mt-2.5 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-zinc-500 dark:text-neutral-500">
              Preview bag only · Checkout not connected
            </p>
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-zinc-200 bg-white text-[#027559] dark:border-[#242424] dark:bg-[#141414] dark:text-[#03bf93]">
              <StoreIcon name="bag" size={24} />
            </span>
            <p className="mt-4 text-sm font-extrabold uppercase tracking-[0.06em] text-zinc-950 dark:text-white">
              Your bag is empty
            </p>
            <p className="mt-1.5 max-w-[260px] text-xs leading-relaxed text-zinc-600 dark:text-neutral-400">
              Explore Drop 01 silhouettes and save your size to your bag.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {BAG_QUICK_CATEGORIES.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className="inline-flex min-h-8 items-center rounded-full border border-zinc-300 bg-white px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-800 transition-colors hover:border-[#027559] hover:text-[#027559] dark:border-[#2a2a2a] dark:bg-[#141414] dark:text-neutral-200 dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="shrink-0 border-t border-zinc-200 bg-[#F6F5F2] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 dark:border-[#1f1f1f] dark:bg-[#0B0B0B] sm:px-6">
            <Link
              href="/shop/"
              onClick={onClose}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F2] dark:bg-white dark:text-[#080808] dark:hover:bg-zinc-200 dark:focus-visible:ring-[#03bf93] dark:focus-visible:ring-offset-[#0B0B0B]"
            >
              <span>Shop All</span>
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
  titleBadge,
  headerAction,
  onClose,
  align,
  children,
}: {
  title: string;
  titleBadge?: string;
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
    ? "relative z-10 flex h-dvh w-full max-w-[440px] flex-col overflow-hidden border-l border-zinc-200 bg-[#F6F5F2] text-zinc-950 shadow-2xl dark:border-[#242424] dark:bg-[#0B0B0B] dark:text-[#f5f5f5]"
    : align === "top"
      ? "relative z-10 mt-14 flex max-h-[85dvh] w-full max-w-[700px] flex-col overflow-y-auto rounded-2xl border border-zinc-200 bg-[#F6F5F2] p-5 text-zinc-950 shadow-2xl dark:border-[#2a2a2a] dark:bg-[#101010] dark:text-white sm:mt-20 sm:p-7"
      : "relative z-10 flex max-h-[90dvh] w-full max-w-[760px] flex-col overflow-y-auto rounded-2xl border border-zinc-200 bg-[#F6F5F2] p-5 text-zinc-950 shadow-2xl dark:border-[#2a2a2a] dark:bg-[#101010] dark:text-white sm:p-7";

  return (
    <div className={wrapperClass}>
      <button type="button" aria-label="Close dialog" onClick={onClose} className="absolute inset-0 cursor-pointer" />
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={titleBadge ? `${title} (${Number(titleBadge)})` : title}
        className={panelClass}
      >
        <div
          className={`relative flex shrink-0 items-center justify-between gap-3 border-b border-zinc-200 dark:border-[#1f1f1f] ${
            isDrawer ? "px-5 py-4 sm:px-6" : "pb-4"
          }`}
        >
          {isDrawer ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-px left-5 h-[1.5px] w-10 bg-[#027559] dark:bg-[#03bf93] sm:left-6"
            />
          ) : null}
          <div className="flex min-w-0 items-baseline gap-2.5">
            <h2 className="truncate text-sm font-extrabold uppercase tracking-[0.06em] text-zinc-950 dark:text-white">
              {title}
            </h2>
            {titleBadge ? (
              <span className="shrink-0 font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#027559] tabular-nums dark:text-[#03bf93]">
                {titleBadge}
              </span>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-3">
            {headerAction}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-zinc-300 text-zinc-700 transition-colors hover:border-zinc-950 hover:bg-zinc-950 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:border-[#2c2c2c] dark:text-neutral-300 dark:hover:border-white dark:hover:bg-white dark:hover:text-[#080808] dark:focus-visible:ring-[#03bf93]"
            >
              <StoreIcon name="close" size={16} />
            </button>
          </div>
        </div>
        {children}
      </section>
    </div>
  );
}
