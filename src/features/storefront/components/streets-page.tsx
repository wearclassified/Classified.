"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
  score?: number;
  timestamp?: string;
};

const syncedReels = (reelsData.reels as InstagramReel[]) ?? [];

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

function StreetReelCard({ reel }: { reel: InstagramReel }) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const loadedRef = useRef(false);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState<string | undefined>(undefined);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.45 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shouldLoad = Boolean(reel.mediaUrl) && (hovered || inView);

  useEffect(() => {
    if (!shouldLoad || loadedRef.current) return;
    loadedRef.current = true;
    let cancelled = false;
    void getCachedVideoBlobUrl(reel.mediaUrl).then((url) => {
      if (!cancelled) setResolvedSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, [shouldLoad, reel.mediaUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !resolvedSrc) return;
    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    if (hovered || inView) {
      video.play().catch(() => {
        // Ignore autoplay restrictions until interaction
      });
    } else if (!video.paused) {
      video.pause();
    }
  }, [resolvedSrc, hovered, inView]);

  return (
    <a
      ref={cardRef}
      href={reel.permalink}
      target="_blank"
      rel="noopener noreferrer"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className="group flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white transition-colors hover:border-[#027559] dark:border-[#222222] dark:bg-[#111111] dark:hover:border-[#03bf93]"
    >
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-zinc-900">
        {reel.thumbnailUrl ? (
          <img
            src={reel.thumbnailUrl}
            alt={reel.caption || "Classified street reel"}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : null}

        {resolvedSrc ? (
          <video
            ref={videoRef}
            src={resolvedSrc}
            poster={reel.thumbnailUrl}
            autoPlay
            muted
            loop
            playsInline
            controlsList="nodownload"
            disablePictureInPicture
            preload="none"
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : null}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-2.5 pb-2.5 pt-10 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-white sm:px-3 sm:text-[10px]">
          <span className="inline-flex items-center gap-1">
            <StoreIcon name="instagram" size={12} className="text-[#03bf93]" />
            {formatCompactCount(reel.views)}
          </span>
          <span className="inline-flex items-center gap-1 text-zinc-200">
            <StoreIcon name="heart" size={11} className="text-white/90" />
            {formatCompactCount(reel.likes)}
          </span>
        </div>
      </div>

      {reel.caption ? (
        <div className="p-2.5 sm:p-3">
          <p className="line-clamp-2 text-[10.5px] leading-snug text-zinc-700 dark:text-neutral-300 sm:text-[11px]">
            {reel.caption}
          </p>
        </div>
      ) : null}
    </a>
  );
}

/**
 * Dedicated Streets feed showcasing synced Classified. reels and culture clips.
 */
export function StreetsPage() {
  const [sortBy, setSortBy] = useState<"trending" | "latest">("trending");

  const sortedReels = useMemo(() => {
    const list = [...syncedReels];
    if (sortBy === "latest") {
      list.sort((a, b) => (b.timestamp ?? "").localeCompare(a.timestamp ?? ""));
    } else {
      list.sort((a, b) => (b.score ?? b.views) - (a.score ?? a.views));
    }
    return list;
  }, [sortBy]);

  return (
    <div className="store-container mx-auto max-w-6xl pb-12 pt-10 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-16">
      <header className="mb-8 border-b border-zinc-200 pb-6 dark:border-[#1f1f1f] sm:mb-10 sm:pb-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-zinc-500 dark:text-neutral-500">
          CLASSIFIED. // STREET MOTION
        </p>
        <div className="mt-2.5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold uppercase tracking-[-0.02em] text-zinc-950 dark:text-white sm:text-4xl">
              Streets
            </h1>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-zinc-600 dark:text-neutral-400 sm:text-sm">
              Reels, lookbook clips, and moments from the Classified. community.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white p-1 dark:border-[#262626] dark:bg-[#111111]">
            {(["trending", "latest"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={sortBy === option}
                onClick={() => setSortBy(option)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  sortBy === option
                    ? "bg-zinc-950 text-white dark:bg-[#f5f5f5] dark:text-[#080808]"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-neutral-400 dark:hover:text-white"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </header>

      <section aria-label="Street motion reels">
        <div className="mb-4 flex items-center justify-between sm:mb-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500 dark:text-neutral-400">
            {sortedReels.length} {sortedReels.length === 1 ? "Reel" : "Reels"}
          </p>
          <a
            href="https://www.instagram.com/wearclassified/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#027559] transition-opacity hover:opacity-80 dark:text-[#03bf93]"
          >
            <StoreIcon name="instagram" size={12} />
            <span>Instagram →</span>
          </a>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {sortedReels.map((reel) => (
            <StreetReelCard key={reel.id} reel={reel} />
          ))}
        </div>
      </section>
    </div>
  );
}

