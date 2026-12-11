"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";

const brandDisplayFont = localFont({
  src: "../../../../public/fonts/denica.otf",
  display: "swap",
  preload: false,
});

type EditorialLookCard = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  image: string;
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
    title: "Signature Hoodie",
    subtitle: "460 GSM Fleece",
    href: "/product/signature-hoodie/",
    image: "/images/editorial-look-1.webp",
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
    title: "Core Boxy Tee",
    subtitle: "280 GSM Cotton",
    href: "/product/core-oversized-tee/",
    image: "/images/editorial-look-2.webp",
    imageAlt: "Classified Core Oversized Tee with black wide-leg trousers studio lookbook",
    enterStart: 0.08,
    enterEnd: 0.92,
    exitStart: 0.08,
    exitEnd: 0.92,
    slideDistanceX: 215,
  },
  {
    id: "editorial-utility-cargo",
    title: "Utility Cargo",
    subtitle: "Drop 01 · Soon",
    href: "/product/utility-cargo-pant/",
    image: "/images/editorial-look-3.webp",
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
  const sectionRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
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

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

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
        <div className="relative pt-6 pb-2 md:pb-20 lg:pb-28 xl:pb-32">
          {/* Layer 2 (z-20): Centered Italic Oversized Denica Wordmark */}
          <div
            ref={wordmarkRef}
            aria-hidden="true"
            className="pointer-events-none relative z-20 flex w-full will-change-[transform,opacity] select-none justify-center"
          >
            <p className="relative inline-block whitespace-nowrap">
              <span
                data-wordmark-text
                className={`${brandDisplayFont.className} inline-block origin-center [transform:skewX(-10deg)_scaleY(1.32)] text-[clamp(3.35rem,18vw,5.1rem)] uppercase leading-[0.82] tracking-[-0.052em] text-white sm:text-[clamp(4.9rem,18.4vw,8.2rem)] md:[transform:skewX(-10deg)_scaleY(1.3)] md:text-[clamp(6rem,18.4vw,16.8rem)] lg:[transform:skewX(-10deg)_scaleY(1.26)]`}
              >
                CLASSIFIED.
              </span>
            </p>
          </div>

          {/* 3-Card Lookbook Cluster: each outer parallax wrapper participates directly in section stacking context */}
          <div className="-mt-3 grid grid-cols-3 items-end gap-1.5 min-[390px]:gap-2 min-[430px]:-mt-4 sm:-mt-6 sm:gap-3 md:pointer-events-auto md:absolute md:bottom-0 md:right-0 md:mt-0 md:w-[53%] md:gap-2.5 lg:w-[46.5%] lg:gap-3.5">
            {editorialLookCards.map((card, index) => (
              <div
                key={card.id}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                className={`relative will-change-[transform,opacity] ${card.popOut ? "z-30" : "z-10"}`}
              >
                <Link
                  href={card.href}
                  className="group relative flex flex-col focus-visible:outline-none"
                >
                  <div
                    className={`relative aspect-[3/3.65] w-full ${
                      card.popOut ? "overflow-visible" : "overflow-hidden"
                    } rounded-t-[8px] sm:rounded-t-[11px]`}
                  >
                    {/* Unified neutral silver studio backdrop */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 rounded-t-[8px] bg-gradient-to-b from-[#b4b7bc] via-[#d2d4d8] to-[#e4e5e8] shadow-[0_14px_34px_rgba(0,0,0,0.55)] transition-colors duration-300 group-hover:from-[#bec1c6] sm:rounded-t-[11px]"
                    />

                    {/* Cutout studio lookbook portrait */}
                    <div
                      className={`pointer-events-none absolute inset-x-0 bottom-0 overflow-x-clip ${
                        card.popOut
                          ? "-top-[17%] sm:-top-[19%] md:-top-[21%]"
                          : "top-[4%] rounded-t-[8px] sm:rounded-t-[11px]"
                      }`}
                    >
                      <Image
                        src={card.image}
                        alt={card.imageAlt}
                        fill
                        loading="lazy"
                        decoding="async"
                        unoptimized
                        sizes="(max-width: 767px) 32vw, 18vw"
                        className={`object-contain object-bottom transition-transform duration-500 ease-out motion-reduce:transition-none ${
                          card.popOut
                            ? "scale-[1.06] group-hover:scale-[1.09]"
                            : "scale-[1.03] group-hover:scale-[1.06]"
                        }`}
                      />
                    </div>
                  </div>

                  {/* Clean White Lookbook Footer */}
                  <div className="relative rounded-b-[8px] bg-white px-1.5 py-1.5 text-left shadow-[0_12px_28px_rgba(0,0,0,0.45)] min-[390px]:px-2 sm:rounded-b-[11px] sm:px-2.5 sm:py-2 lg:px-3.5 lg:py-3">
                    <p className="truncate text-[8.5px] font-extrabold tracking-tight text-[#0a0a0a] min-[390px]:text-[9.5px] sm:text-[10.5px] lg:text-[13px]">
                      {card.title}
                    </p>
                    <p className="mt-0.5 truncate text-[7.5px] font-medium text-[#6b7280] min-[390px]:text-[8px] sm:text-[9px] lg:text-[11px]">
                      {card.subtitle}
                    </p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
