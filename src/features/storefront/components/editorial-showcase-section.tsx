"use client";

import { useEffect, useRef, useState } from "react";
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
  const overlayCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [tiltIndex, setTiltIndex] = useState<number | null>(null);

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
                          loading="lazy"
                          decoding="async"
                          unoptimized
                          sizes="(max-width: 767px) 32vw, 18vw"
                          className="scale-[1.03] object-contain object-bottom transition-transform duration-500 ease-out motion-reduce:transition-none"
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
                          loading="lazy"
                          decoding="async"
                          unoptimized
                          sizes="(max-width: 767px) 32vw, 18vw"
                          className={`object-contain object-bottom transition-transform duration-500 ease-out motion-reduce:transition-none ${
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
      </div>
    </section>
  );
}
