"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { formatBDT, getDiscountPercent, type StoreProduct } from "../data/catalog";
import { StoreIcon } from "./store-icon";

const EMPTY_SUGGESTIONS = ["Tee", "Hoodie", "Cargo", "Accessories"];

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
                        className={`group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-xl border bg-[#0e0e0e]/90 text-left transition-all duration-200 hover:border-[#3d3d3d] ${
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
};

export function CartDrawer({ lines, onClose, onQuantityChange }: CartDrawerProps) {
  const itemCount = lines.reduce((total, line) => total + line.quantity, 0);

  return (
    <OverlayFrame title={`Your bag (${itemCount})`} onClose={onClose} align="right">
      {lines.length ? (
        <>
          <ul className="mt-5 divide-y divide-[#292929]">
            {lines.map((line) => (
              <li key={`${line.product.id}-${line.size}`} className="flex gap-3 py-4">
                <span className="relative h-24 w-[72px] shrink-0 overflow-hidden rounded-md bg-[#1a1a1a]">
                  <Image
                    src={line.product.image}
                    alt=""
                    fill
                    unoptimized
                    sizes="72px"
                    className="object-cover"
                  />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="text-xs font-medium text-white">{line.product.name}</p>
                  <p className="mt-1 text-[10px] text-[#999]">Size {line.size}</p>
                  <p className="mt-2 text-xs text-[#ddd]">{formatBDT(line.product.price ?? 0)}</p>
                  <div className="mt-auto flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      aria-label={`Decrease ${line.product.name} quantity`}
                      onClick={() => onQuantityChange(line.product.id, line.size, -1)}
                      className="store-quantity-action"
                    >
                      <StoreIcon name="minus" size={14} />
                    </button>
                    <span aria-label={`Quantity ${line.quantity}`} className="text-xs text-white">
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${line.product.name} quantity`}
                      onClick={() => onQuantityChange(line.product.id, line.size, 1)}
                      className="store-quantity-action"
                    >
                      <StoreIcon name="plus" size={14} />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[10px] leading-5 text-[#999]">
            Preview cart only. Checkout and orders are not connected.
          </p>
        </>
      ) : (
        <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
          <StoreIcon name="bag" size={29} className="text-[#999]" />
          <p className="mt-4 text-sm text-white">Your bag is empty.</p>
          <p className="mt-2 text-xs text-[#999]">Explore the collection and add a piece.</p>
        </div>
      )}
      <div className="mt-auto border-t border-[#292929] pt-5">
        <button type="button" onClick={onClose} className="store-button-primary w-full justify-center">
          Continue exploring
          <StoreIcon name="arrow-right" size={17} />
        </button>
        <p className="mt-3 text-center text-[9px] text-[#777]">Checkout is not available in this preview.</p>
      </div>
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

  return (
    <OverlayFrame title={product.name} onClose={onClose} align="center">
      <div className="grid gap-5 pt-4 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:items-center">
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[260px] overflow-hidden rounded-lg bg-[#1a1a1a] sm:max-w-none">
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
          <p className="text-[9px] uppercase tracking-[0.2em] text-[#999]">Classified. preview</p>
          <h3 className="mt-2 text-lg font-semibold uppercase tracking-[0.04em] text-white">
            {product.name}
          </h3>
          {product.comingSoon ? (
            <>
              <p className="mt-3 text-sm text-[#aaa]">Coming soon</p>
              <p className="mt-3 text-xs leading-5 text-[#8c8c8c]">
                This piece is part of the upcoming preview collection and is not available to order.
              </p>
            </>
          ) : (
            <>
              <p className="mt-3 text-sm text-[#ddd]">{formatBDT(product.price ?? 0)}</p>
              <fieldset className="mt-6">
                <legend className="text-[9px] uppercase tracking-[0.18em] text-[#aaa]">Select size</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["S", "M", "L", "XL"].map((item) => (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={size === item}
                      onClick={() => setSize(item)}
                      className={`store-size-option ${size === item ? "store-size-option-active" : ""}`}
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
            className="store-button-primary mt-6 w-full justify-center disabled:cursor-not-allowed disabled:opacity-40"
          >
            {product.comingSoon ? "Coming soon" : "Add to bag"}
            {!product.comingSoon ? <StoreIcon name="bag" size={17} /> : null}
          </button>
          <p className="mt-3 text-[9px] leading-4 text-[#777]">
            Preview only — no order or payment will be placed.
          </p>
        </div>
      </div>
    </OverlayFrame>
  );
}

function OverlayFrame({
  title,
  onClose,
  align,
  children,
}: {
  title: string;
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

  const panelPosition =
    align === "right"
      ? "items-stretch justify-end"
      : align === "top"
        ? "items-start justify-center"
        : "items-center justify-center";
  const panelSize =
    align === "right"
      ? "h-full w-full max-w-[460px]"
      : align === "top"
        ? "mt-14 w-full max-w-[700px] sm:mt-20"
        : "max-h-[90dvh] w-full max-w-[760px]";

  return (
    <div className={`fixed inset-0 z-[80] flex ${panelPosition} bg-black/70 p-0 backdrop-blur-sm sm:p-4`}>
      <button type="button" aria-label="Close dialog" onClick={onClose} className="absolute inset-0" />
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 flex flex-col overflow-y-auto border border-[#333] bg-[#101010] p-5 shadow-2xl sm:p-7 ${panelSize} ${
          align === "center" ? "rounded-xl" : align === "top" ? "rounded-xl" : "sm:rounded-l-xl"
        }`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#333] pb-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="store-header-action -mr-2 -mt-2"
          >
            <StoreIcon name="close" />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
