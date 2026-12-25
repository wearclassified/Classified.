"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { getHomeDiscountPercent as getDiscountPercent, type StoreProduct } from "../data/home-catalog";
import { formatCurrencyPrice, useCurrency } from "../currency";
import { StoreIcon } from "./store-icon";

type LatestDropsSectionProps = {
  products: StoreProduct[];
  wishlist: Set<string>;
  onWishlistToggle: (productId: string) => void;
  onAddToCart: (product: StoreProduct, size: string) => void;
};

/**
 * Drop showcase positioned directly below the hero featuring bordered cards,
 * discount pricing pills, wishlist toggles, and quick add-to-cart actions.
 */
export function LatestDropsSection({
  products,
  wishlist,
  onWishlistToggle,
  onAddToCart,
}: LatestDropsSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const currency = useCurrency();

  const scrollTrack = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const firstCard = track.firstElementChild as HTMLElement | null;
    const step = firstCard ? firstCard.offsetWidth + 20 : track.clientWidth * 0.5;
    track.scrollBy({ left: direction * step * 2, behavior: "smooth" });
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("DeviceOrientationEvent" in window)) return;

    let rafId = 0;
    let targetTilt = 0; // -1 (tilted left) .. +1 (tilted right)
    let smoothedTilt = 0;
    let velocity = 0;
    let isUserTouching = false;
    let resumeAt = 0;
    let prevTime = performance.now();

    const applyCardLean = (tilt: number) => {
      const cards = track.children;
      const shiftX = tilt * 10;
      const tiltDeg = tilt * 1.35;
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i] as HTMLElement;
        if (Math.abs(tilt) < 0.01) {
          card.style.transform = "";
        } else {
          card.style.transform = `translate3d(${shiftX.toFixed(2)}px, 0, 0) rotate(${tiltDeg.toFixed(2)}deg)`;
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      if (window.innerWidth >= 1024) {
        applyCardLean(0);
        rafId = 0;
        return;
      }

      const canTilt = !isUserTouching && now >= resumeAt;
      const activeTarget = canTilt ? targetTilt : 0;
      smoothedTilt += (activeTarget - smoothedTilt) * 0.14;

      // Tilt left (gamma < 0) -> cards fall left (scrollLeft increases); tilt right (gamma > 0) -> cards fall right (scrollLeft decreases)
      const targetVelocity = canTilt ? -smoothedTilt * 420 : 0;
      velocity += (targetVelocity - velocity) * 0.16;

      if (Math.abs(velocity) > 1.5) {
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        const nextLeft = Math.max(0, Math.min(maxScroll, track.scrollLeft + velocity * dt));
        track.scrollLeft = nextLeft;
      } else if (Math.abs(smoothedTilt) < 0.015) {
        applyCardLean(0);
        rafId = 0;
        return;
      }

      applyCardLean(smoothedTilt);
      rafId = window.requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (!rafId) {
        prevTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || window.innerWidth >= 1024) return;
      const deadzone = 4.5;
      const raw = Math.abs(e.gamma) <= deadzone ? 0 : e.gamma - Math.sign(e.gamma) * deadzone;
      targetTilt = Math.max(-1, Math.min(1, raw / 28));
      if (targetTilt !== 0 || Math.abs(smoothedTilt) > 0.015) {
        ensureLoop();
      }
    };

    const handleTouchStart = () => {
      isUserTouching = true;
      targetTilt = 0;
      velocity = 0;
      applyCardLean(0);
    };

    const handleTouchEnd = () => {
      isUserTouching = false;
      resumeAt = performance.now() + 900;
    };

    window.addEventListener("deviceorientation", handleOrientation, { passive: true });
    track.addEventListener("touchstart", handleTouchStart, { passive: true });
    track.addEventListener("touchend", handleTouchEnd, { passive: true });
    track.addEventListener("touchcancel", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("deviceorientation", handleOrientation);
      track.removeEventListener("touchstart", handleTouchStart);
      track.removeEventListener("touchend", handleTouchEnd);
      track.removeEventListener("touchcancel", handleTouchEnd);
      if (rafId) window.cancelAnimationFrame(rafId);
      applyCardLean(0);
    };
  }, []);

  return (
    <section id="latest-drops" aria-labelledby="latest-drops-heading" className="store-container overflow-x-clip py-6 sm:py-8 lg:py-10">
      <div className="relative mb-5 flex items-center justify-center sm:mb-6">
        <h2
          id="latest-drops-heading"
          className="text-center text-xl font-extrabold italic tracking-[-0.02em] text-[#f5f5f5] sm:text-2xl lg:text-[1.75rem]"
        >
          Latest <span className="text-[#027559] dark:text-[#03bf93]">Drops</span>
        </h2>

        <div className="absolute right-0 hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={() => scrollTrack(-1)}
            aria-label="Scroll latest drops left"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-800 transition-colors hover:border-[#03bf93] hover:text-[#03bf93] dark:border-[#262626] dark:bg-[#121212] dark:text-zinc-200"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => scrollTrack(1)}
            aria-label="Scroll latest drops right"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-800 transition-colors hover:border-[#03bf93] hover:text-[#03bf93] dark:border-[#262626] dark:bg-[#121212] dark:text-zinc-200"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="scrollbar-hide -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-pl-4 scroll-smooth px-4 sm:-mx-8 sm:gap-5 sm:scroll-pl-8 sm:px-8 lg:mx-0 lg:gap-6 lg:scroll-pl-0 lg:px-0"
      >
        {products.map((product) => {
          const isWishlisted = wishlist.has(product.id);
          const discountPercent = getDiscountPercent(product.price, product.originalPrice);
          const badgeLabel = product.dropBadge ?? (product.comingSoon ? "Coming Soon" : product.label);

          return (
            <article
              key={product.id}
              className="card-green-hover group flex w-[calc((100%-0.75rem)/2)] min-w-0 max-w-none shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-zinc-200/90 !bg-transparent transition-colors duration-300 dark:border-[#222222] dark:!bg-transparent sm:w-[44vw] md:w-[36vw] lg:w-[calc((100%-4.5rem)/4)] xl:w-[calc((100%-6rem)/5)]"
            >
              {/* Framed Product Media */}
              <div className="p-1.5 pb-0 sm:p-2.5 sm:pb-0">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-zinc-100 dark:bg-[#161616]">
                  <Link href={`/product/${product.id}/`} className="relative block h-full w-full">
                    <img
                      src={product.image}
                      srcSet={
                        product.image.endsWith(".webp") && !product.image.includes("?")
                          ? `${product.image.replace(/\.webp$/, "-300.webp")} 300w, ${product.image.replace(/\.webp$/, "-420.webp")} 420w, ${product.image} 720w`
                          : undefined
                      }
                      sizes="(max-width: 639px) 170px, (max-width: 1023px) 36vw, 20vw"
                      alt={product.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className={`absolute inset-0 h-full w-full rounded-lg object-cover transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none group-hover:scale-[1.035] ${
                        product.hoverImage ? "group-hover:opacity-0" : ""
                      }`}
                    />
                    {product.hoverImage ? (
                      <img
                        src={product.hoverImage}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                        className="pointer-events-none absolute inset-0 h-full w-full rounded-lg object-cover opacity-0 transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none group-hover:scale-[1.035] group-hover:opacity-100"
                      />
                    ) : null}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-t from-black/25 via-transparent to-black/10"
                    />
                  </Link>

                  {badgeLabel ? (
                    <span className="pointer-events-none absolute left-1.5 top-1.5 rounded-full border border-white/15 !bg-black/75 px-2 py-0.5 font-mono text-[7.5px] font-medium uppercase leading-none tracking-[0.14em] !text-white backdrop-blur-sm sm:left-2.5 sm:top-2.5 sm:px-2.5 sm:py-1 sm:text-[9px] sm:tracking-[0.16em]">
                      {badgeLabel}
                    </span>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => onWishlistToggle(product.id)}
                    aria-pressed={isWishlisted}
                    aria-label={`${isWishlisted ? "Remove" : "Save"} ${product.name} ${isWishlisted ? "from" : "to"} wishlist`}
                    className={`absolute right-1.5 top-1.5 z-10 -m-1.5 inline-flex cursor-pointer items-center justify-center p-1.5 transition-transform duration-200 hover:scale-110 active:scale-95 hover:text-white sm:right-2.5 sm:top-2.5 ${
                      isWishlisted ? "text-[#03bf93]" : "text-white/95"
                    }`}
                  >
                    <StoreIcon
                      name="heart"
                      size={24}
                      className={`h-4 w-4 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] sm:h-6 sm:w-6 ${
                        isWishlisted ? "fill-[#03bf93]" : ""
                      }`}
                    />
                  </button>

                  {!product.comingSoon ? (
                    <div
                      aria-label={`Quick add size for ${product.name}`}
                      className="absolute inset-x-1.5 bottom-1.5 z-10 hidden translate-y-2 items-center justify-between gap-1 rounded-md border border-white/15 !bg-black/75 p-1 opacity-0 backdrop-blur-md transition-[opacity,transform] duration-250 ease-out group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none sm:inset-x-2 sm:bottom-2 sm:flex"
                    >
                      {(["S", "M", "L", "XL"] as const).map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => onAddToCart(product, size)}
                          aria-label={`Add ${product.name} size ${size} to cart`}
                          className="flex-1 cursor-pointer rounded py-1.5 font-mono text-[10px] font-semibold uppercase leading-none tracking-[0.08em] !text-white transition-colors hover:!bg-[#03bf93] hover:!text-[#051410]"
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Product Details */}
              <Link
                href={`/product/${product.id}/`}
                className="flex flex-1 flex-col px-2.5 pb-3 pt-2.5 sm:px-4 sm:pb-4 sm:pt-3.5"
              >
                <h3 className="truncate text-[11px] font-bold uppercase leading-tight tracking-[0.05em] text-zinc-900 dark:text-[#f5f5f5] sm:text-[14px] sm:tracking-[0.06em]">
                  {product.name}
                </h3>
                <p className="mt-0.5 truncate font-mono text-[8.5px] uppercase tracking-[0.09em] text-zinc-500 dark:text-[#8a8a8a] sm:mt-1 sm:text-[10px] sm:tracking-[0.1em]">
                  {product.categoryLabel ?? product.tagline ?? "Streetwear Essential"}
                </p>

                <div className="mt-auto flex flex-wrap items-center gap-x-1.5 gap-y-1 pt-2 sm:gap-x-2 sm:gap-y-1.5 sm:pt-3">
                  {product.comingSoon ? (
                    <>
                      <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-600 dark:text-[#b8b8b8] sm:text-[12px] sm:tracking-[0.1em]">
                        Coming Soon
                      </span>
                      <span className="rounded-full border border-zinc-300 bg-zinc-100 px-1.5 py-0.5 font-mono text-[7.5px] font-medium uppercase leading-none tracking-[0.1em] text-zinc-500 dark:border-[#2e2e2e] dark:bg-[#141414] dark:text-[#8f8f8f] sm:px-2 sm:text-[9px] sm:tracking-[0.12em]">
                        Drop 01
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[11.5px] font-semibold tracking-[-0.01em] text-zinc-900 tabular-nums dark:text-white sm:text-[14.5px]">
                        {formatCurrencyPrice(product.price ?? 0, currency)}
                      </span>
                      {product.originalPrice ? (
                        <span className="text-[9.5px] font-normal text-zinc-400 line-through tabular-nums dark:text-[#666666] sm:text-[12px]">
                          {formatCurrencyPrice(product.originalPrice, currency)}
                        </span>
                      ) : null}
                      {discountPercent ? (
                        <span className="rounded-full border border-[#03bf93]/35 bg-[#03bf93]/10 px-1.5 py-0.5 font-mono text-[7.5px] font-semibold uppercase leading-none tracking-[0.1em] text-[#027559] dark:border-[#03bf93]/30 dark:text-[#03bf93] sm:px-2 sm:text-[9px] sm:tracking-[0.12em]">
                          {discountPercent}% OFF
                        </span>
                      ) : null}
                    </>
                  )}
                </div>
              </Link>

              {/* Full-Width Bottom Action */}
              <div className="border-t border-zinc-200 dark:border-[#262626]">
                {product.comingSoon ? (
                  <Link
                    href={`/product/${product.id}/`}
                    className="flex min-h-9 w-full items-center justify-center text-[9.5px] font-semibold uppercase tracking-[0.14em] text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-[#9a9a9a] dark:hover:bg-white/5 dark:hover:text-white sm:min-h-11 sm:text-[10.5px] sm:tracking-[0.18em]"
                  >
                    Coming Soon
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAddToCart(product, "M")}
                    className="flex min-h-9 w-full cursor-pointer items-center justify-center text-[9.5px] font-semibold uppercase tracking-[0.14em] text-zinc-900 transition-colors hover:bg-[#03bf93] hover:text-[#051410] dark:text-[#f5f5f5] dark:hover:bg-[#f5f5f5] dark:hover:text-[#080808] sm:min-h-11 sm:text-[10.5px] sm:tracking-[0.18em]"
                  >
                    Add to Cart
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-7 flex justify-center sm:mt-9">
        <Link
          href="/shop/"
          className="relative inline-block pb-1.5 pt-1.5 text-xs font-medium uppercase tracking-[0.22em] text-zinc-900 transition-colors duration-300 ease-out after:absolute after:bottom-0 after:left-1/2 after:h-[1.5px] after:w-full after:-translate-x-1/2 after:origin-center after:scale-x-0 after:bg-[#03bf93] after:transition-transform after:duration-300 after:ease-out hover:text-[#03bf93] hover:after:scale-x-100 focus-visible:text-[#03bf93] focus-visible:after:scale-x-100 active:after:scale-x-100 motion-reduce:after:transition-none dark:text-[#f5f5f5] sm:text-[13px]"
        >
          View All Items
        </Link>
      </div>
    </section>
  );
}
