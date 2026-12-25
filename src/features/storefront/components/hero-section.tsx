"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Full-bleed editorial hero with oversized condensed typography layered behind
 * a theme-aware transparent model cutout and 3D mouse/gyroscope parallax.
 * - Light mode: off-white backdrop, black display text, black-tee model (`hero-model-light.png`)
 * - Dark mode: obsidian backdrop, white display text, white-tee model (`hero-model-dark.png`)
 */
export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const modelLayerRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);
  const tickRef = useRef<() => void>(() => {});

  const applyTransforms = useCallback((x: number, y: number) => {
    if (textLayerRef.current) {
      textLayerRef.current.style.transform = `perspective(1200px) translate3d(${(x * -7).toFixed(2)}px, ${(y * -4).toFixed(2)}px, 0) rotateY(${(x * 0.8).toFixed(2)}deg) rotateX(${(y * -0.6).toFixed(2)}deg)`;
    }
    if (modelLayerRef.current) {
      modelLayerRef.current.style.transform = `perspective(1200px) translate3d(${(x * 11).toFixed(2)}px, ${(y * 6).toFixed(2)}px, 0) rotateY(${(x * 1.6).toFixed(2)}deg) rotateX(${(y * -1).toFixed(2)}deg)`;
    }
  }, []);

  const scheduleTick = useCallback(() => {
    if (!rafRef.current) {
      rafRef.current = window.requestAnimationFrame(() => tickRef.current());
    }
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    let active = true;

    const tick = () => {
      rafRef.current = 0;
      if (!active) return;
      const cur = currentRef.current;
      const tgt = targetRef.current;
      const dx = tgt.x - cur.x;
      const dy = tgt.y - cur.y;
      if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) {
        cur.x = tgt.x;
        cur.y = tgt.y;
        applyTransforms(cur.x, cur.y);
        return;
      }
      cur.x += dx * 0.085;
      cur.y += dy * 0.085;
      applyTransforms(cur.x, cur.y);
      rafRef.current = window.requestAnimationFrame(tick);
    };
    tickRef.current = tick;

    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null && event.beta === null) return;
      const gx = Math.max(-1, Math.min(1, (event.gamma ?? 0) / 45));
      const gy = Math.max(-1, Math.min(1, ((event.beta ?? 45) - 45) / 45));
      targetRef.current.x = gx;
      targetRef.current.y = gy;
      scheduleTick();
    };

    if ("DeviceOrientationEvent" in window) {
      window.addEventListener("deviceorientation", handleOrientation, { passive: true });
    }

    return () => {
      active = false;
      tickRef.current = () => {};
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      if ("DeviceOrientationEvent" in window) {
        window.removeEventListener("deviceorientation", handleOrientation);
      }
      applyTransforms(0, 0);
    };
  }, [applyTransforms, scheduleTick]);

  const handleMouseMove = useCallback((event: React.MouseEvent<HTMLElement>) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    targetRef.current.x = Math.max(-1, Math.min(1, nx));
    targetRef.current.y = Math.max(-1, Math.min(1, ny));
    scheduleTick();
  }, [scheduleTick]);

  const handleMouseLeave = useCallback(() => {
    targetRef.current.x = 0;
    targetRef.current.y = 0;
    scheduleTick();
  }, [scheduleTick]);

  return (
    <section
      ref={sectionRef}
      aria-label="Classified featured look"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-[72svh] w-full flex-col justify-between overflow-hidden bg-[#F6F5F2] px-4 pb-6 pt-18 text-[#0a0a0a] transition-colors duration-300 dark:bg-[#080808] dark:text-[#f5f5f5] sm:min-h-[84svh] sm:px-8 sm:pb-8 sm:pt-24 lg:min-h-[92svh] lg:px-12 lg:pb-10"
    >
      {/* Top spacer for balanced vertical framing */}
      <div className="h-1 sm:h-3" aria-hidden="true" />

      {/* Center Stage: Giant Condensed CLASSIFIED. behind centered model cutout */}
      <div className="relative flex flex-1 items-center justify-center py-2 sm:py-4">
        {/* Background Oversized Condensed Typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none px-1 sm:px-3 lg:px-6"
        >
          <div ref={textLayerRef} className="will-change-transform">
            <div className="hero-wordmark-enter">
              <svg
                viewBox="0 0 1400 240"
                className="block h-[24svh] min-h-[140px] w-full overflow-visible sm:h-[34svh] md:h-[40svh] lg:h-[48svh] xl:h-[52svh] xl:max-h-[540px]"
                preserveAspectRatio="none"
              >
                <text
                  x="700"
                  y="194"
                  textAnchor="middle"
                  textLength="1388"
                  lengthAdjust="spacing"
                  className="fill-[#0c0c0c] font-black uppercase dark:fill-[#f5f5f5]"
                  style={{
                    fontFamily: "var(--font-geist-sans), 'Impact', 'Arial Narrow', sans-serif",
                    fontSize: "194px",
                    fontWeight: 900,
                    letterSpacing: "0.02em",
                  }}
                >
                  CLASSIFIED.
                </text>
              </svg>
            </div>
          </div>
        </div>

        {/* Foreground Model Cutout (responsive srcSet; only active theme image downloads) */}
        <div ref={modelLayerRef} className="relative z-10 flex items-end justify-center will-change-transform">
          <div className="hero-model-enter relative flex items-end justify-center">
            {/* Light Mode Model (Black Tee & Black Bag) */}
            <picture className="block dark:hidden">
              <source
                type="image/avif"
                srcSet="/images/hero-model-light-340.avif 340w, /images/hero-model-light-520.avif 520w, /images/hero-model-light.avif 768w"
                sizes="(max-width: 639px) 296px, (max-width: 1023px) 460px, 600px"
              />
              <img
                src="/images/hero-model-light.webp"
                srcSet="/images/hero-model-light-340.webp 340w, /images/hero-model-light-540.webp 540w, /images/hero-model-light.webp 768w"
                sizes="(max-width: 639px) 296px, (max-width: 1023px) 460px, 600px"
                alt="Classified streetwear editorial model in black oversized tee and denim"
                width={768}
                height={1024}
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                className="block h-[48svh] min-h-[300px] max-h-[820px] w-auto max-w-[92vw] object-contain object-bottom drop-shadow-[0_18px_36px_rgba(0,0,0,0.14)] sm:h-[62svh] md:h-[68svh] lg:h-[75svh] xl:h-[78svh]"
              />
            </picture>
            {/* Dark Mode Model (White Tee & White Bag) */}
            <picture className="hidden dark:block">
              <source
                type="image/avif"
                srcSet="/images/hero-model-dark-340.avif 340w, /images/hero-model-dark-520.avif 520w, /images/hero-model-dark.avif 768w"
                sizes="(max-width: 639px) 296px, (max-width: 1023px) 460px, 600px"
              />
              <img
                src="/images/hero-model-dark.webp"
                srcSet="/images/hero-model-dark-340.webp 340w, /images/hero-model-dark-540.webp 540w, /images/hero-model-dark.webp 768w"
                sizes="(max-width: 639px) 296px, (max-width: 1023px) 460px, 600px"
                alt="Classified streetwear editorial model in white oversized tee and denim"
                width={768}
                height={1024}
                loading="lazy"
                decoding="async"
                fetchPriority="low"
                className="block h-[48svh] min-h-[300px] max-h-[820px] w-auto max-w-[92vw] object-contain object-bottom drop-shadow-[0_24px_48px_rgba(0,0,0,0.75)] sm:h-[62svh] md:h-[68svh] lg:h-[75svh] xl:h-[78svh]"
              />
            </picture>
          </div>
        </div>
      </div>

      {/* Bottom Corner Micro-Labels */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 pt-2 text-[9px] font-medium uppercase tracking-[0.14em] text-zinc-700 dark:text-zinc-300 sm:text-[11px] sm:tracking-[0.16em]">
        <span>NOT FOR EVERYONE</span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#03bf93]" />
          <span>STREETWEAR CLOTHING</span>
        </span>
      </div>
    </section>
  );
}
