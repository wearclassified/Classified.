"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";
import { storeProducts } from "../data/catalog";
import { formatCurrencyPrice, useCurrency } from "../currency";
import { StoreIcon } from "./store-icon";

const brandDisplayFont = localFont({
  src: "../../../../public/fonts/denica.otf",
  display: "swap",
  preload: false,
});

type EditorialLookCard = {
  id: string;
  productId: string;
  title: string;
  subtitle: string;
  href: string;
  image: string;
  lightImage: string;
  imageAlt: string;
  popOut?: boolean;
  enterStart: number;
  enterEnd: number;
  exitStart: number;
  exitEnd: number;
  slideDistanceX: number;
};

const editorialLookCards: EditorialLookCard[] = [
  {
    id: "editorial-signature-hoodie",
    productId: "signature-hoodie",
    title: "Signature Hoodie",
    subtitle: "460 GSM Fleece",
    href: "/product/signature-hoodie/",
    image: "/images/editorial-look-1.webp",
    lightImage: "/images/editorial-look-1-light.webp?v=2",
    imageAlt: "Classified Signature Hoodie black heavyweight fleece studio lookbook",
    popOut: true,
    enterStart: 0.0,
    enterEnd: 0.84,
    exitStart: 0.16,
    exitEnd: 1.0,
    slideDistanceX: 165,
  },
  {
    id: "editorial-core-tee",
    productId: "core-oversized-tee",
    title: "Core Boxy Tee",
    subtitle: "280 GSM Cotton",
    href: "/product/core-oversized-tee/",
    image: "/images/editorial-look-2.webp",
    lightImage: "/images/editorial-look-2-light.webp?v=2",
    imageAlt: "Classified Core Oversized Tee with black wide-leg trousers studio lookbook",
    enterStart: 0.08,
    enterEnd: 0.92,
    exitStart: 0.08,
    exitEnd: 0.92,
    slideDistanceX: 215,
  },
  {
    id: "editorial-utility-cargo",
    productId: "utility-cargo-pant",
    title: "Utility Cargo",
    subtitle: "Drop 01 · Soon",
    href: "/product/utility-cargo-pant/",
    image: "/images/editorial-look-3.webp",
    lightImage: "/images/editorial-look-3-light.webp?v=2",
    imageAlt: "Classified heavyweight black hoodie and tactical utility cargo pant lookbook",
    enterStart: 0.16,
    enterEnd: 1.0,
    exitStart: 0.0,
    exitEnd: 0.84,
    slideDistanceX: 265,
  },
];

const WORDMARK_ENTER_DISTANCE_Y = 92;
const WORDMARK_EXIT_DISTANCE_Y = -125;

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function windowProgress(progress: number, start: number, end: number): number {
  return clamp01((progress - start) / Math.max(0.001, end - start));
}

/**
 * High-contrast editorial lookbook showcase featuring an oversized italic Denica
 * display wordmark interleaved between stacked studio lookbook cards with
 * scroll-driven parallax entrance (completing at viewport center) and exit.
 */
export function EditorialShowcaseSection() {
  const currency = useCurrency();
  const sectionRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const overlayCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const spotlightCardRef = useRef<HTMLDivElement>(null);
  const spotlightTitleRef = useRef<HTMLSpanElement>(null);
  const flipSnapshotRef = useRef<{
    direction: "enter" | "exit";
    cardIndex: number;
    cardRect: DOMRect | null;
    titleRect: DOMRect | null;
  } | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [tiltIndex, setTiltIndex] = useState<number | null>(null);
  const [selectedCardIndex, setSelectedCardIndex] = useState<number | null>(null);

  const selectedCard = selectedCardIndex !== null ? editorialLookCards[selectedCardIndex] : null;
  const selectedProduct = selectedCard
    ? storeProducts.find((item) => item.id === selectedCard.productId) ?? null
    : null;

  const openSpotlight = (index: number) => {
    const cardEl = cardRefs.current[index];
    const titleEl = wordmarkRef.current;
    flipSnapshotRef.current = {
      direction: "enter",
      cardIndex: index,
      cardRect: cardEl ? cardEl.getBoundingClientRect() : null,
      titleRect: titleEl ? titleEl.getBoundingClientRect() : null,
    };
    setSelectedCardIndex(index);
  };

  const closeSpotlight = () => {
    if (selectedCardIndex === null) return;
    const cardEl = spotlightCardRef.current;
    const titleEl = spotlightTitleRef.current;
    flipSnapshotRef.current = {
      direction: "exit",
      cardIndex: selectedCardIndex,
      cardRect: cardEl ? cardEl.getBoundingClientRect() : null,
      titleRect: titleEl ? titleEl.getBoundingClientRect() : null,
    };
    setSelectedCardIndex(null);
  };

  useLayoutEffect(() => {
    const snap = flipSnapshotRef.current;
    if (!snap) return;
    flipSnapshotRef.current = null;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animateFlip = (
      el: HTMLElement | null,
      fromRect: DOMRect | null,
      with3DFlip: boolean,
      spinSign: number,
    ) => {
      if (!el || !fromRect) return;
      const toRect = el.getBoundingClientRect();
      if (!toRect.width || !toRect.height) return;

      const dx = fromRect.left + fromRect.width / 2 - (toRect.left + toRect.width / 2);
      const dy = fromRect.top + fromRect.height / 2 - (toRect.top + toRect.height / 2);
      const sx = fromRect.width / toRect.width;
      const sy = fromRect.height / toRect.height;

      if (with3DFlip) {
        const entering = spinSign > 0;
        const midX = dx * 0.42;
        const midY = dy * 0.42 - 12;
        const midScaleX = (sx + 1) * 0.5;
        const midScaleY = (sy + 1) * 0.5;

        el.animate(
          [
            {
              opacity: 0.92,
              transform: `perspective(1400px) translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) rotateY(${180 * spinSign}deg) rotateX(${entering ? 8 : -6}deg)`,
            },
            {
              opacity: 1,
              offset: 0.48,
              transform: `perspective(1400px) translate3d(${midX.toFixed(1)}px, ${midY.toFixed(1)}px, 64px) scale(${midScaleX.toFixed(3)}, ${midScaleY.toFixed(3)}) rotateY(${82 * spinSign}deg) rotateX(4deg)`,
            },
            {
              opacity: 1,
              transform: "perspective(1400px) translate3d(0, 0, 0) scale(1, 1) rotateY(0deg) rotateX(0deg)",
            },
          ],
          {
            duration: 820,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "none",
          },
        );
      } else {
        // Text morph: preserve proportions, lift in 3D with a smooth italic un-skew arc
        const uniformScale = Math.max(0.45, Math.min(2.6, Math.sqrt(sx * sy)));
        const entering = spinSign > 0;
        const startSkew = entering ? -10 : 6;
        const midSkew = entering ? -3 : -3;
        const startRotateX = entering ? 12 : -8;

        el.animate(
          [
            {
              opacity: 0.65,
              transform: `perspective(1200px) translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${uniformScale.toFixed(3)}) skewX(${startSkew}deg) rotateX(${startRotateX}deg)`,
            },
            {
              opacity: 0.95,
              offset: 0.46,
              transform: `perspective(1200px) translate3d(${(dx * 0.32).toFixed(1)}px, ${(dy * 0.32 - 12).toFixed(1)}px, 44px) scale(${((uniformScale + 1) * 0.5).toFixed(3)}) skewX(${midSkew}deg) rotateX(3deg)`,
            },
            {
              opacity: 1,
              transform: "perspective(1200px) translate3d(0, 0, 0) scale(1) skewX(0deg) rotateX(0deg)",
            },
          ],
          {
            duration: 860,
            easing: "cubic-bezier(0.22, 1, 0.3, 1)",
            fill: "none",
          },
        );
      }
    };

    if (snap.direction === "enter" && selectedCardIndex !== null) {
      animateFlip(spotlightCardRef.current, snap.cardRect, true, 1);
      animateFlip(spotlightTitleRef.current, snap.titleRect, false, 1);
    } else if (snap.direction === "exit" && selectedCardIndex === null) {
      const targetCard = cardRefs.current[snap.cardIndex] ?? null;
      animateFlip(targetCard, snap.cardRect, true, -1);
      animateFlip(overlayCardRefs.current[snap.cardIndex] ?? null, snap.cardRect, true, -1);
      animateFlip(wordmarkRef.current, snap.titleRect, false, -1);

      cardRefs.current.forEach((el, idx) => {
        if (!el || idx === snap.cardIndex) return;
        el.animate(
          [
            { opacity: 0, transform: "translate3d(28px, 0, 0) scale(0.96)" },
            { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
          ],
          {
            duration: 620,
            delay: 140 + idx * 55,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "both",
          },
        );
      });
    }
  }, [selectedCardIndex]);

  useEffect(() => {
    if (selectedCardIndex !== null) return;
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      return;
    }

    let rafId = 0;
    let currentCenterRatio = 0.5;
    let targetCenterRatio = 0.5;

    const readCenterRatio = () => {
      const rect = section.getBoundingClientRect();
      const viewportH = window.innerHeight || 1;
      return (rect.top + rect.height / 2) / viewportH;
    };

    const applyScrollParallax = (centerRatio: number) => {
      const isDesktopOrTablet = window.innerWidth >= 768;
      const scaleX = isDesktopOrTablet ? 1 : 0.55;
      const scaleY = isDesktopOrTablet ? 1 : 0.55;

      // Enter completes by the time the section center reaches middle of screen (centerRatio: 1.12 -> 0.52)
      const enterProgress = clamp01((1.12 - centerRatio) / 0.6);
      // Exit begins once the user scrolls further down past center plateau (centerRatio: 0.44 -> -0.18)
      const exitProgress = clamp01((0.44 - centerRatio) / 0.62);

      if (wordmarkRef.current) {
        const enterEased = 1 - Math.pow(1 - enterProgress, 2.2);
        const exitEased = Math.pow(exitProgress, 1.25);

        const y =
          (1 - enterEased) * WORDMARK_ENTER_DISTANCE_Y * scaleY +
          exitEased * WORDMARK_EXIT_DISTANCE_Y * scaleY;
        const opacity = clamp01(enterEased * 1.15) * clamp01(1 - exitProgress * 1.25);

        wordmarkRef.current.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        wordmarkRef.current.style.opacity = opacity.toFixed(3);
      }

      editorialLookCards.forEach((card, index) => {
        const el = cardRefs.current[index];
        if (!el) return;

        const cardEnterRaw = windowProgress(enterProgress, card.enterStart, card.enterEnd);
        const cardExitRaw = windowProgress(exitProgress, card.exitStart, card.exitEnd);

        const enterEased = 1 - Math.pow(1 - cardEnterRaw, 2.2);
        const exitEased = Math.pow(cardExitRaw, 1.25);

        // Slide IN from right to left ((1 - enterEased) * +distance -> 0), then OUT left to right (0 -> +distance)
        const x = ((1 - enterEased) + exitEased) * card.slideDistanceX * scaleX;
        const opacity = clamp01(enterEased * 1.2) * clamp01(1 - cardExitRaw * 1.2);

        el.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
        el.style.opacity = opacity.toFixed(3);
        el.style.pointerEvents = opacity < 0.08 ? "none" : "";

        const overlayEl = overlayCardRefs.current[index];
        if (overlayEl) {
          overlayEl.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
          overlayEl.style.opacity = opacity.toFixed(3);
        }
      });
    };

    const tick = () => {
      currentCenterRatio += (targetCenterRatio - currentCenterRatio) * 0.18;
      if (Math.abs(targetCenterRatio - currentCenterRatio) <= 0.0008) {
        currentCenterRatio = targetCenterRatio;
        applyScrollParallax(currentCenterRatio);
        rafId = 0;
        return;
      }
      applyScrollParallax(currentCenterRatio);
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleUpdate = () => {
      targetCenterRatio = readCenterRatio();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    targetCenterRatio = readCenterRatio();
    currentCenterRatio = targetCenterRatio;
    applyScrollParallax(currentCenterRatio);

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    let engagedTilt = false;
    let currentTiltSlot: number | null = null;
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || window.innerWidth >= 1024) return;
      const g = e.gamma;
      if (!engagedTilt && Math.abs(g) < 9) return;
      engagedTilt = true;

      let nextSlot = currentTiltSlot ?? 0;
      if (g <= -10) {
        nextSlot = 0;
      } else if (g >= 18) {
        nextSlot = 2;
      } else if (g >= -6 && g <= 14) {
        nextSlot = 1;
      }

      if (nextSlot !== currentTiltSlot) {
        currentTiltSlot = nextSlot;
        setTiltIndex(nextSlot);
      }
    };

    if ("DeviceOrientationEvent" in window) {
      window.addEventListener("deviceorientation", handleOrientation, { passive: true });
    }

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if ("DeviceOrientationEvent" in window) {
        window.removeEventListener("deviceorientation", handleOrientation);
      }
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [selectedCardIndex]);

  return (
    <section
      ref={sectionRef}
      id="editorial-lookbook"
      aria-labelledby="editorial-lookbook-heading"
      className="relative isolate overflow-x-clip bg-[#080808] py-12 sm:py-16 lg:py-24"
    >
      <h2 id="editorial-lookbook-heading" className="sr-only">
        Classified Editorial Lookbook
      </h2>

      <div className="store-container">
        {selectedCard ? (
          <div className="grid grid-cols-[0.9fr_1.1fr] items-center gap-2.5 py-3 sm:grid-cols-2 sm:gap-8 md:grid-cols-[0.95fr_1.05fr] md:gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16 lg:py-8">
            {/* Left Grid: 3D Flipping Selected Card (FLIP-morphed directly from clicked card) */}
            <div className="flex justify-center md:justify-start">
              <div
                ref={spotlightCardRef}
                key={selectedCard.id}
                className="w-full max-w-full sm:max-w-[340px] md:max-w-full lg:max-w-[540px] will-change-transform"
              >
                <div className="flex flex-col">
                  <div className="relative aspect-[3/3.75] w-full overflow-hidden rounded-t-[8px] border border-b-0 border-[#1c5245] bg-[radial-gradient(ellipse_at_50%_34%,#0c332b_0%,#06211b_55%,#03130f_100%)] shadow-[0_22px_48px_rgba(0,0,0,0.65)] sm:aspect-[3/3.65] sm:rounded-t-[12px] lg:rounded-t-[16px]">
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[4%]">
                      <Image
                        src={selectedCard.image}
                        alt={selectedCard.imageAlt}
                        fill
                        loading="eager"
                        decoding="async"
                        fetchPriority="low"
                        unoptimized
                        sizes="(max-width: 767px) 46vw, 540px"
                        className="pointer-events-none scale-[1.04] object-contain object-bottom opacity-0 transition-opacity duration-200 dark:opacity-100"
                      />
                      <Image
                        src={selectedCard.lightImage}
                        alt={selectedCard.imageAlt}
                        fill
                        loading="eager"
                        decoding="async"
                        fetchPriority="low"
                        unoptimized
                        sizes="(max-width: 767px) 46vw, 540px"
                        className="scale-[1.04] object-contain object-bottom opacity-100 transition-opacity duration-200 dark:pointer-events-none dark:opacity-0"
                      />
                    </div>
                  </div>
                  <div className="rounded-b-[8px] bg-white px-2.5 py-2 text-left shadow-[0_14px_32px_rgba(0,0,0,0.5)] sm:rounded-b-[12px] sm:px-4 sm:py-3 lg:rounded-b-[16px] lg:px-6 lg:py-4">
                    <p className="truncate text-[clamp(10px,2.8vw,12px)] font-extrabold tracking-tight text-[#0a0a0a] sm:text-sm lg:text-lg">
                      {selectedCard.title}
                    </p>
                    <p className="mt-0.5 truncate text-[clamp(8.5px,2.3vw,10px)] font-medium text-[#6b7280] sm:text-xs lg:text-sm">
                      {selectedCard.subtitle}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Grid: Product Spotlight Details & Controls */}
            <div
              key={`${selectedCard.id}-details`}
              className="flex min-w-0 flex-col items-start justify-center text-left lg:pl-4"
            >
              <p className="mb-0.5 flex flex-wrap items-baseline gap-x-1.5 text-[clamp(14.5px,4.4vw,21px)] font-black uppercase leading-[1.08] tracking-[0.015em] text-white sm:mb-0 sm:gap-x-2.5 sm:text-3xl sm:leading-[1.05] lg:mb-2 lg:text-5xl lg:leading-[1.02] xl:text-[3.5rem]">
                <span className="inline-flex items-baseline gap-x-1 whitespace-nowrap sm:gap-x-2.5">
                  <span className="inline-block [animation:editorial-panel-fade-in_0.5s_cubic-bezier(0.22,1,0.36,1)_0.18s_both] motion-reduce:animate-none">
                    The
                  </span>
                  <span ref={spotlightTitleRef} className="inline-block will-change-transform">
                    Classified<span className="text-[#03bf93]">.</span>
                  </span>
                </span>
                <span className="inline-block whitespace-nowrap [animation:editorial-panel-fade-in_0.5s_cubic-bezier(0.22,1,0.36,1)_0.18s_both] motion-reduce:animate-none">
                  Archive Edition
                </span>
              </p>

              <p className="mt-0.5 font-mono text-[clamp(7px,1.9vw,8.5px)] font-semibold uppercase tracking-[0.16em] text-[#03bf93] [animation:editorial-panel-fade-in_0.55s_cubic-bezier(0.22,1,0.36,1)_0.14s_both] motion-reduce:animate-none sm:mt-1.5 sm:text-[10px] sm:tracking-[0.22em] lg:mt-2 lg:text-[13px] lg:tracking-[0.24em]">
                Lookbook Spotlight
              </p>
              <h3 className="mt-0.5 text-[clamp(11.5px,3.3vw,14.5px)] font-extrabold uppercase leading-[1.05] tracking-[-0.02em] text-white [animation:editorial-panel-fade-in_0.6s_cubic-bezier(0.22,1,0.36,1)_0.2s_both] motion-reduce:animate-none sm:mt-1.5 sm:text-3xl lg:mt-3 lg:text-5xl xl:text-[3.5rem]">
                {selectedProduct?.name ?? selectedCard.title}
              </h3>
              <p className="mt-0.5 text-[clamp(7.5px,2.1vw,9px)] font-medium uppercase tracking-[0.12em] text-[#9ca3af] [animation:editorial-panel-fade-in_0.6s_cubic-bezier(0.22,1,0.36,1)_0.24s_both] motion-reduce:animate-none sm:mt-1 sm:text-xs sm:tracking-[0.14em] lg:mt-1.5 lg:text-base lg:tracking-[0.16em]">
                {selectedCard.subtitle}
              </p>

              {selectedProduct ? (
                <div className="mt-1 flex flex-wrap items-center gap-2 [animation:editorial-panel-fade-in_0.6s_cubic-bezier(0.22,1,0.36,1)_0.28s_both] motion-reduce:animate-none sm:mt-3 sm:gap-3 lg:mt-5 lg:gap-4">
                  {selectedProduct.comingSoon || typeof selectedProduct.price !== "number" ? (
                    <span className="rounded-full border border-[#03bf93]/50 bg-[#03bf93]/10 px-2.5 py-0.5 font-mono text-[clamp(8px,2.4vw,10px)] font-semibold uppercase tracking-[0.12em] text-[#03bf93] sm:px-3 sm:py-1 sm:text-xs sm:tracking-[0.14em] lg:px-4 lg:py-1.5 lg:text-sm">
                      Coming Soon
                    </span>
                  ) : (
                    <>
                      <span className="text-[clamp(11px,3.3vw,14px)] font-extrabold text-white sm:text-xl lg:text-3xl">
                        {formatCurrencyPrice(selectedProduct.price, currency)}
                      </span>
                      {typeof selectedProduct.originalPrice === "number" ? (
                        <span className="text-[clamp(9px,2.5vw,11px)] text-[#6b7280] line-through sm:text-sm lg:text-lg">
                          {formatCurrencyPrice(selectedProduct.originalPrice, currency)}
                        </span>
                      ) : null}
                    </>
                  )}
                </div>
              ) : null}

              {selectedProduct?.description ? (
                <p className="mt-1 max-w-xl text-[clamp(8px,2.2vw,9.5px)] leading-[1.32] text-[#b3b3b3] [animation:editorial-panel-fade-in_0.6s_cubic-bezier(0.22,1,0.36,1)_0.32s_both] motion-reduce:animate-none sm:mt-3 sm:text-sm sm:leading-relaxed lg:mt-5 lg:max-w-2xl lg:text-[17px] lg:leading-[1.65]">
                  {selectedProduct.description}
                </p>
              ) : null}

              <div className="mt-1.5 flex flex-nowrap items-center gap-1.5 [animation:editorial-panel-fade-in_0.6s_cubic-bezier(0.22,1,0.36,1)_0.38s_both] motion-reduce:animate-none sm:mt-5 sm:gap-3 lg:mt-8 lg:gap-4">
                <Link
                  href={selectedCard.href}
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-[#03bf93] px-[clamp(7px,2vw,13px)] py-[clamp(5px,1.5vw,8px)] text-[clamp(7.5px,2.1vw,10px)] font-extrabold uppercase tracking-[0.08em] text-[#051410] transition-colors hover:bg-[#05d3a3] sm:gap-2 sm:px-5 sm:py-3 sm:text-xs sm:tracking-[0.14em] lg:px-7 lg:py-3.5 lg:text-sm"
                >
                  View Product
                  <StoreIcon name="arrow-right" size={11} className="sm:h-4 sm:w-4" />
                </Link>

                <button
                  type="button"
                  onClick={closeSpotlight}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border border-[#2a2a2a] bg-[#121212] px-[clamp(7px,1.9vw,11px)] py-[clamp(5px,1.5vw,8px)] text-[clamp(7.5px,2.1vw,10px)] font-bold uppercase tracking-[0.08em] text-[#d4d4d4] transition-colors hover:border-[#03bf93] hover:text-white sm:gap-2 sm:px-4 sm:py-3 sm:text-xs sm:tracking-[0.14em] lg:px-5 lg:py-3.5 lg:text-sm"
                >
                  <StoreIcon name="arrow-right" size={10} className="rotate-180 sm:h-4 sm:w-4" />
                  Back
                </button>
              </div>
            </div>
          </div>
        ) : (
        <div className="relative pt-10 pb-3 sm:pt-12 md:pt-8 md:pb-24 lg:pt-12 lg:pb-32 xl:pb-36">
          {/* Layer 2 (z-20): Centered Italic Oversized Denica Wordmark */}
          <div className="pointer-events-none max-md:absolute max-md:inset-x-0 max-md:top-[44%] max-md:z-20 max-md:-translate-y-1/2 md:static">
            <div
              ref={wordmarkRef}
              aria-hidden="true"
              className="pointer-events-none relative z-20 flex w-full will-change-[transform,opacity] select-none justify-center"
            >
              <p className="relative inline-block whitespace-nowrap">
                <span
                  data-wordmark-text
                  className={`${brandDisplayFont.className} inline-block origin-center [paint-order:stroke_fill] [-webkit-text-stroke:1.75px_#ffffff] sm:[-webkit-text-stroke:3px_#ffffff] lg:[-webkit-text-stroke:4.5px_#ffffff] [transform:skewX(-10deg)_scaleY(1.32)] text-[clamp(3.05rem,16.2vw,4.7rem)] uppercase leading-[0.82] tracking-[-0.015em] text-white sm:text-[clamp(4.6rem,17vw,7.6rem)] sm:tracking-[-0.018em] md:[transform:skewX(-10deg)_scaleY(1.3)] md:text-[clamp(5.6rem,16.8vw,15.2rem)] lg:[transform:skewX(-10deg)_scaleY(1.26)] lg:tracking-[-0.02em]`}
                >
                  CLASSIFIED.
                </span>
              </p>
            </div>
          </div>

          {/* Layer 1 (z-10): 3-Card Lookbook Cluster (frames & inactive PNGs stay behind CLASSIFIED.) */}
          <div className="relative z-10 grid grid-cols-3 items-end gap-1.5 min-[390px]:gap-2 sm:gap-3 md:pointer-events-auto md:absolute md:bottom-0 md:right-0 md:mt-0 md:w-[59%] md:gap-2.5 lg:w-[54%] lg:gap-4 xl:w-[52%]">
            {editorialLookCards.map((card, index) => {
              const activeIndex = hoveredIndex ?? tiltIndex ?? 0;
              const isActive = activeIndex === index;

              return (
                <div
                  key={card.id}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onFocus={() => setHoveredIndex(index)}
                  onBlur={() => setHoveredIndex(null)}
                  className="relative will-change-[transform,opacity]"
                >
                  <Link
                    href={card.href}
                    onClick={(e) => {
                      e.preventDefault();
                      openSpotlight(index);
                    }}
                    className={`group relative flex flex-col [perspective:900px] transition-all duration-500 ease-out focus-visible:outline-none ${
                      isActive ? "-translate-y-1.5 scale-100 opacity-100" : "scale-[0.97] opacity-90"
                    }`}
                  >
                    <div className="relative aspect-[3/3.65] w-full overflow-hidden rounded-t-[8px] sm:rounded-t-[11px]">
                      {/* Deep dark-green studio backdrop matching Oversized Tees (tilts back in 3D when active) */}
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 origin-bottom rounded-t-[8px] border border-b-0 shadow-[0_14px_34px_rgba(0,0,0,0.55)] transition-all duration-500 ease-out sm:rounded-t-[11px] ${
                          isActive
                            ? "border-[#1c5245] bg-[radial-gradient(ellipse_at_50%_34%,#0c332b_0%,#06211b_55%,#03130f_100%)] [transform:perspective(900px)_rotateX(11deg)_translateZ(-14px)_scale(0.985)]"
                            : "border-[#143d33]/70 bg-[radial-gradient(ellipse_at_50%_34%,#092a23_0%,#051c17_55%,#03110e_100%)]"
                        }`}
                      />

                      {/* Inactive card portrait (stays inside card & behind CLASSIFIED. when not active) */}
                      <div
                        className={`pointer-events-none absolute inset-x-0 bottom-0 top-[4%] overflow-x-clip rounded-t-[8px] transition-opacity duration-300 ease-out sm:rounded-t-[11px] ${
                          isActive ? "opacity-0" : "opacity-100"
                        }`}
                      >
                        <Image
                          src={card.image}
                          alt={card.imageAlt}
                          fill
                          loading="eager"
                          decoding="async"
                          unoptimized
                          sizes="(max-width: 767px) 32vw, 18vw"
                          className="pointer-events-none scale-[1.03] object-contain object-bottom opacity-0 transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none dark:opacity-100"
                        />
                        <Image
                          src={card.lightImage}
                          alt={card.imageAlt}
                          fill
                          loading="eager"
                          decoding="async"
                          unoptimized
                          sizes="(max-width: 767px) 32vw, 18vw"
                          className="scale-[1.03] object-contain object-bottom opacity-100 transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none dark:pointer-events-none dark:opacity-0"
                        />
                      </div>
                    </div>

                    {/* Clean White Lookbook Footer (tilts back in 3D with the card when active) */}
                    <div
                      className={`relative origin-top rounded-b-[8px] bg-white px-1.5 py-1.5 text-left shadow-[0_12px_28px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-out min-[390px]:px-2 sm:rounded-b-[11px] sm:px-2.5 sm:py-2 lg:px-3.5 lg:py-3 ${
                        isActive
                          ? "[transform:perspective(900px)_rotateX(11deg)_translateZ(-14px)_scale(0.985)]"
                          : ""
                      }`}
                    >
                      <p className="truncate text-[8.5px] font-extrabold tracking-tight text-[#0a0a0a] min-[390px]:text-[9.5px] sm:text-[10.5px] lg:text-[13px]">
                        {card.title}
                      </p>
                      <p className="mt-0.5 truncate text-[7.5px] font-medium text-[#6b7280] min-[390px]:text-[8px] sm:text-[9px] lg:text-[11px]">
                        {card.subtitle}
                      </p>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Layer 3 (z-30): Active PNG Cutout Overlay (sits in front of CLASSIFIED. so text sits between card & PNG) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-3 z-30 grid grid-cols-3 items-end gap-1.5 min-[390px]:gap-2 sm:gap-3 md:bottom-0 md:left-auto md:right-0 md:w-[59%] md:gap-2.5 lg:w-[54%] lg:gap-4 xl:w-[52%]"
          >
            {editorialLookCards.map((card, index) => {
              const activeIndex = hoveredIndex ?? tiltIndex ?? 0;
              const isActive = activeIndex === index;

              return (
                <div
                  key={`${card.id}-overlay`}
                  ref={(el) => {
                    overlayCardRefs.current[index] = el;
                  }}
                  className="relative will-change-[transform,opacity]"
                >
                  <div
                    className={`flex flex-col [perspective:900px] transition-all duration-500 ease-out ${
                      isActive ? "-translate-y-1.5 scale-100" : "scale-[0.97]"
                    }`}
                  >
                    <div className="relative aspect-[3/3.65] w-full overflow-visible [clip-path:inset(-120%_-40%_2px_-40%)]">
                      <div
                        className={`pointer-events-none absolute inset-x-0 bottom-0 origin-bottom transition-all duration-500 ease-out ${
                          isActive
                            ? "-top-[17%] opacity-100 [transform:perspective(900px)_rotateX(-3deg)_translate3d(0,0,32px)_scale(1.10)] sm:-top-[19%] md:-top-[21%]"
                            : "top-[4%] opacity-0"
                        }`}
                      >
                        <Image
                          src={card.image}
                          alt=""
                          fill
                          loading="eager"
                          decoding="async"
                          unoptimized
                          sizes="(max-width: 767px) 32vw, 18vw"
                          className={`pointer-events-none object-contain object-bottom opacity-0 transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none dark:opacity-100 ${
                            isActive ? "scale-[1.10]" : "scale-[1.03]"
                          }`}
                        />
                        <Image
                          src={card.lightImage}
                          alt=""
                          fill
                          loading="eager"
                          decoding="async"
                          unoptimized
                          sizes="(max-width: 767px) 32vw, 18vw"
                          className={`object-contain object-bottom opacity-100 transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none dark:pointer-events-none dark:opacity-0 ${
                            isActive ? "scale-[1.10]" : "scale-[1.03]"
                          }`}
                        />
                      </div>
                    </div>

                    {/* Invisible height-matched footer spacer so overlay aligns pixel-for-pixel with Layer 1 */}
                    <div className="invisible px-1.5 py-1.5 min-[390px]:px-2 sm:px-2.5 sm:py-2 lg:px-3.5 lg:py-3">
                      <p className="truncate text-[8.5px] font-extrabold tracking-tight min-[390px]:text-[9.5px] sm:text-[10.5px] lg:text-[13px]">
                        {card.title}
                      </p>
                      <p className="mt-0.5 truncate text-[7.5px] font-medium min-[390px]:text-[8px] sm:text-[9px] lg:text-[11px]">
                        {card.subtitle}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        )}
      </div>
    </section>
  );
}
