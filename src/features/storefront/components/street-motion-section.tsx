"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import reelsData from "../data/instagram-reels.json";
import { StoreIcon } from "./store-icon";

type InstagramReel = {
  id: string;
  caption?: string;
  mediaUrl: string;
  thumbnailUrl?: string;
  permalink: string;
  views: number;
  likes: number;
  reach: number;
};

type MotionSlide = {
  id: string;
  src: string;
  poster?: string;
  alt: string;
  href: string;
  isVideo?: boolean;
  external?: boolean;
  stats?: { views: number; likes: number; reach: number };
};

const fallbackSlides: MotionSlide[] = [
  {
    id: "dhaka-campaign",
    src: "/images/campaign-dhaka.webp",
    alt: "Classified Dhaka street campaign",
    href: "/shop/",
  },
  {
    id: "oversized-tee",
    src: "/images/product-core-oversized-tee.webp",
    alt: "Core Oversized Tee street look",
    href: "/product/core-oversized-tee/",
  },
  {
    id: "signature-hoodie",
    src: "/images/product-signature-hoodie.webp",
    alt: "Signature Hoodie street look",
    href: "/product/signature-hoodie/",
  },
  {
    id: "utility-cargo",
    src: "/images/product-utility-cargo-pant.webp",
    alt: "Utility Cargo Pant street look",
    href: "/product/utility-cargo-pant/",
  },
  {
    id: "hoodie-oversized",
    src: "/images/subcategory-hoodie-oversized.webp",
    alt: "Oversized Hoodie editorial portrait",
    href: "/collections/hoodies/",
  },
  {
    id: "pants-baggy",
    src: "/images/subcategory-pants-baggy.webp",
    alt: "Baggy Pants editorial portrait",
    href: "/collections/pants/",
  },
  {
    id: "acid-wash-tee",
    src: "/images/subcategory-acid-wash.webp",
    alt: "Acid Wash Tee editorial portrait",
    href: "/collections/tees/",
  },
  {
    id: "beanie-drop",
    src: "/images/product-classified-beanie.webp",
    alt: "Classified Add-Ons keychain and accessories",
    href: "/collections/addons/",
  },
];

function formatCompactCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(count);
}

const blobUrlCache = new Map<string, Promise<string>>();

function getCachedVideoBlobUrl(src: string): Promise<string> {
  const existing = blobUrlCache.get(src);
  if (existing) return existing;

  const promise = fetch(src)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to load video: ${res.status}`);
      return res.arrayBuffer();
    })
    .then((buf) => {
      const bytes = new Uint8Array(buf);
      if (src.endsWith(".txt")) {
        for (let i = 0; i < Math.min(64, bytes.length); i++) {
          bytes[i] ^= 0x5a;
        }
      }
      return URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
    })
    .catch(() => src);

  blobUrlCache.set(src, promise);
  return promise;
}

function AutoPlayReelVideo({
  src,
  poster,
  sectionVisible,
}: {
  src: string;
  poster?: string;
  sectionVisible: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const visibleRef = useRef(false);
  const loadedRef = useRef(false);
  const [resolvedSrc, setResolvedSrc] = useState<string | undefined>(undefined);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !resolvedSrc) return;

    el.defaultMuted = true;
    el.muted = true;
    el.playsInline = true;
    if (visibleRef.current && sectionVisible) {
      el.play().catch(() => {
        // Ignore autoplay restriction errors if browser blocks until interaction
      });
    }
  }, [resolvedSrc, sectionVisible]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (!sectionVisible) {
      visibleRef.current = false;
      if (!el.paused) el.pause();
      return;
    }

    let cancelled = false;
    el.defaultMuted = true;
    el.muted = true;
    el.playsInline = true;

    const tryPlay = () => {
      if (!visibleRef.current) return;
      el.muted = true;
      if (el.paused && el.src) {
        el.play().catch(() => {
          // Ignore autoplay restriction errors if browser blocks until interaction
        });
      }
    };

    const checkHorizontalVisibility = () => {
      if (cancelled) return;
      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth || 1280;
      const nearScreen = rect.right > -160 && rect.left < vw + 160;
      visibleRef.current = nearScreen;

      if (nearScreen) {
        if (!loadedRef.current) {
          loadedRef.current = true;
          void getCachedVideoBlobUrl(src).then((url) => {
            if (!cancelled) setResolvedSrc(url);
          });
        } else {
          tryPlay();
        }
      } else if (!el.paused) {
        el.pause();
      }
    };

    el.addEventListener("loadeddata", tryPlay);
    el.addEventListener("canplay", tryPlay);

    checkHorizontalVisibility();
    const interval = window.setInterval(checkHorizontalVisibility, 400);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      el.removeEventListener("loadeddata", tryPlay);
      el.removeEventListener("canplay", tryPlay);
    };
  }, [src, sectionVisible]);

  return (
    <video
      ref={videoRef}
      src={resolvedSrc}
      poster={sectionVisible ? poster : undefined}
      autoPlay
      muted
      loop
      playsInline
      controlsList="nodownload"
      disablePictureInPicture
      preload="none"
      draggable={false}
      className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
    />
  );
}

const syncedReels = (reelsData.reels as InstagramReel[]) ?? [];

const activeSlides: MotionSlide[] =
  syncedReels.length > 0
    ? syncedReels.map((reel) => ({
        id: reel.id,
        src: reel.mediaUrl || reel.thumbnailUrl || "/images/campaign-dhaka.webp",
        poster: reel.thumbnailUrl || undefined,
        alt: reel.caption || "Classified Instagram Reel",
        href: reel.permalink,
        isVideo: Boolean(reel.mediaUrl),
        external: true,
        stats: {
          views: reel.views,
          likes: reel.likes,
          reach: reel.reach,
        },
      }))
    : fallbackSlides;

// Duplicate slides for seamless infinite left-to-right loop
const loopedSlides = [...activeSlides, ...activeSlides];

export function StreetMotionSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef<number>(0);
  const halfWidthRef = useRef<number>(0);
  const [sectionVisible, setSectionVisible] = useState(false);
  const touchStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lockedAxis: "x" | "y" | null;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lockedAxis: null,
  });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setSectionVisible(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const measure = () => {
      halfWidthRef.current = track.scrollWidth / 2;
      if (offsetRef.current === 0 && halfWidthRef.current > 0) {
        offsetRef.current = -halfWidthRef.current;
      }
      if (halfWidthRef.current > 0) {
        track.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!sectionVisible) {
      return () => {
        ro.disconnect();
      };
    }

    let rafId = 0;
    let lastTime = performance.now();
    const speedPxPerSec = 42;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const half = halfWidthRef.current;
      if (half > 0) {
        if (!touchStateRef.current.active && !prefersReduced) {
          offsetRef.current -= speedPxPerSec * dt;
        }
        while (offsetRef.current >= 0) {
          offsetRef.current -= half;
        }
        while (offsetRef.current < -half) {
          offsetRef.current += half;
        }
        track.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [sectionVisible]);

  function handleTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchStateRef.current = {
      active: true,
      startX: touch.clientX,
      startY: touch.clientY,
      lastX: touch.clientX,
      lockedAxis: null,
    };
  }

  function handleTouchMove(e: React.TouchEvent<HTMLDivElement>) {
    const state = touchStateRef.current;
    if (!state.active || e.touches.length !== 1) return;
    const touch = e.touches[0];

    if (!state.lockedAxis) {
      const dx = Math.abs(touch.clientX - state.startX);
      const dy = Math.abs(touch.clientY - state.startY);
      if (dx > 6 || dy > 6) {
        state.lockedAxis = dx >= dy ? "x" : "y";
      }
    }

    if (state.lockedAxis === "x") {
      const deltaX = touch.clientX - state.lastX;
      offsetRef.current += deltaX;
    }
    state.lastX = touch.clientX;
  }

  function handleTouchEnd() {
    touchStateRef.current.active = false;
    touchStateRef.current.lockedAxis = null;
  }

  return (
    <section
      ref={sectionRef}
      id="street-motion"
      aria-labelledby="street-motion-heading"
      className="overflow-hidden border-t border-[#1e1e1e] bg-[#080808] py-10 sm:py-14 lg:py-16"
    >
      <div className="store-container mb-5 text-center sm:mb-7">
        <h2
          id="street-motion-heading"
          className="text-xl font-bold tracking-tight text-[#f5f5f5] sm:text-2xl lg:text-3xl"
        >
          Street <span className="text-[#027559] dark:text-[#03bf93]">Motion</span>
        </h2>
      </div>

      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className="w-full touch-pan-y select-none overflow-hidden"
      >
        <div
          ref={trackRef}
          className="flex w-max gap-3 will-change-transform sm:gap-4"
        >
          {loopedSlides.map((slide, index) => {
            const cardClass =
              "group relative aspect-[9/16] w-[48vw] shrink-0 overflow-hidden rounded-2xl border border-[#242424] bg-[#101010] sm:w-[32vw] md:w-[24vw] lg:w-[18.8vw]";
            const media = slide.isVideo ? (
              <AutoPlayReelVideo src={slide.src} poster={slide.poster} sectionVisible={sectionVisible} />
            ) : (
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                loading="lazy"
                decoding="async"
                unoptimized
                sizes="(max-width: 639px) 42vw, (max-width: 1023px) 245px, 270px"
                draggable={false}
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            );

            const overlay = slide.stats ? (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pb-2.5 pt-8 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                <span className="inline-flex items-center gap-1">
                  <StoreIcon name="instagram" size={12} className="text-[#03bf93]" />
                  {formatCompactCount(slide.stats.views)} views
                </span>
                <span className="text-[#d4d4d4]">
                  {formatCompactCount(slide.stats.likes)} ♥ · {formatCompactCount(slide.stats.reach)} reach
                </span>
              </div>
            ) : null;

            return slide.external ? (
              <a
                key={`${slide.id}-${index}`}
                href={slide.href}
                target="_blank"
                rel="noopener noreferrer"
                draggable={false}
                className={cardClass}
              >
                {media}
                {overlay}
              </a>
            ) : (
              <Link
                key={`${slide.id}-${index}`}
                href={slide.href}
                draggable={false}
                className={cardClass}
              >
                {media}
                {overlay}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
