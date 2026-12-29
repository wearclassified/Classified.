"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatCurrencyPrice, useCurrency } from "../currency";
import {
  getStyleProducts,
  styleProfiles,
  type StyleProfile,
  type StyleStill,
} from "../data/styles";
import { StoreIcon } from "./store-icon";

const DROP_TABS = [
  { id: "latest", label: "Latest Drop", href: "/drops/latest/" },
  { id: "upcoming", label: "Upcoming Drops", href: "/drops/upcoming/" },
  { id: "calendar", label: "Drop Calendar", href: "/drops/calendar/" },
  { id: "stories", label: "Release Stories", href: "/drops/stories/" },
] as const;

type DropTabId = (typeof DROP_TABS)[number]["id"];

// ---------------------------------------------------------------------------
// Local-only Style Watchlist (persisted cleanly across Launchpad pages)
// ---------------------------------------------------------------------------
const WATCHLIST_KEY = "classified.styleWatchlist.v1";
const WATCHLIST_EVENT = "classified-style-watchlist-change";
const EMPTY_WATCHLIST: string[] = [];
let cachedWatchlistRaw: string | null = null;
let cachedWatchlistArr: string[] = EMPTY_WATCHLIST;

function readWatchlistSnapshot(): string[] {
  if (typeof window === "undefined") return EMPTY_WATCHLIST;
  try {
    const raw = window.localStorage.getItem(WATCHLIST_KEY);
    if (raw === cachedWatchlistRaw) return cachedWatchlistArr;
    cachedWatchlistRaw = raw;
    if (!raw) {
      cachedWatchlistArr = EMPTY_WATCHLIST;
      return EMPTY_WATCHLIST;
    }
    const parsed: unknown = JSON.parse(raw);
    cachedWatchlistArr = Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : EMPTY_WATCHLIST;
    return cachedWatchlistArr;
  } catch {
    return EMPTY_WATCHLIST;
  }
}

function subscribeWatchlist(callback: () => void) {
  window.addEventListener(WATCHLIST_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(WATCHLIST_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function toggleWatchlistId(styleId: string) {
  try {
    const current = readWatchlistSnapshot();
    const exists = current.includes(styleId);
    const next = exists ? current.filter((id) => id !== styleId) : [...current, styleId];
    const raw = JSON.stringify(next);
    window.localStorage.setItem(WATCHLIST_KEY, raw);
    cachedWatchlistRaw = raw;
    cachedWatchlistArr = next;
    window.dispatchEvent(new Event(WATCHLIST_EVENT));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function useStyleWatchlist() {
  const watchlist = useSyncExternalStore(
    subscribeWatchlist,
    readWatchlistSnapshot,
    () => EMPTY_WATCHLIST,
  );
  const toggle = useCallback((id: string) => toggleWatchlistId(id), []);
  return { watchlist, toggle };
}

function WatchlistButton({
  saved,
  onToggle,
  compact = false,
  tone = "default",
  label,
}: {
  saved: boolean;
  onToggle: () => void;
  compact?: boolean;
  tone?: "default" | "onDark";
  label: string;
}) {
  const baseClass = compact
    ? "inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93]"
    : "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 font-sans text-[11px] font-semibold uppercase tracking-[0.15em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93]";

  const toneClass = saved
    ? "bg-[#027559] !text-white hover:bg-[#026149] dark:bg-[#03bf93] dark:!text-[#051410] dark:hover:bg-[#02a67f]"
    : tone === "onDark"
      ? "border border-white/25 bg-white/[0.06] !text-white hover:border-[#03bf93] hover:!text-[#03bf93]"
      : "border border-[#DEDCD5] bg-transparent text-zinc-800 hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-neutral-200 dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]";

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${label} from Watchlist` : `Add ${label} to Watchlist`}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onToggle();
      }}
      className={`${baseClass} ${toneClass}`}
    >
      <StoreIcon name={saved ? "check" : "plus"} size={compact ? 12 : 14} />
      <span>{saved ? "In Watchlist" : "Watchlist"}</span>
    </button>
  );
}

/**
 * Full-width editorial masthead chrome aligned flush with the desktop header:
 * top hairline utility strip + monumental serif headline + baseline slate stats.
 */
function DropsMasthead({
  activeTab,
  eyebrow,
  title,
  description,
  watchlistCount,
}: {
  activeTab: DropTabId;
  eyebrow: string;
  title: string;
  description: string;
  watchlistCount: number;
}) {
  const liveCount = styleProfiles.filter((s) => s.status === "live").length;
  const upcomingCount = styleProfiles.filter((s) => s.status === "upcoming").length;

  return (
    <header className="w-full border-b border-[#DEDCD5] dark:border-white/12">
      {/* Sleek utility nav bar with active emerald underline tabs */}
      <div className="flex w-full flex-col gap-3 border-b border-[#DEDCD5] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-8 xl:px-16 dark:border-white/10">
        <div className="flex items-center gap-3">
          <Link
            href="/shop/"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-600 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-[#03bf93]"
          >
            <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
              ←
            </span>
            <span>Store</span>
          </Link>
          <span aria-hidden="true" className="text-zinc-300 dark:text-white/20">
            /
          </span>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-950 dark:text-white">
            Launchpad
          </span>
        </div>

        <nav
          aria-label="Launchpad pages"
          className="scrollbar-hide -mb-3 flex items-center gap-5 overflow-x-auto sm:gap-7"
        >
          {DROP_TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative shrink-0 whitespace-nowrap pb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93] ${
                  isActive
                    ? "text-zinc-950 after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#027559] dark:text-white dark:after:bg-[#03bf93]"
                    : "text-zinc-500 hover:text-zinc-950 dark:text-neutral-400 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Monumental asymmetric masthead */}
      <div className="grid w-full gap-6 px-4 py-7 sm:px-8 sm:py-9 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end lg:gap-12 lg:py-11 xl:px-16">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#027559] dark:text-[#03bf93]">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2.9rem,6.6vw,5.4rem)] font-medium leading-[0.88] tracking-[-0.03em] text-zinc-950 dark:text-white">
            {title}
          </h1>
        </div>

        <div className="flex flex-col justify-between gap-5 lg:border-l lg:border-[#DEDCD5] lg:pl-10 dark:lg:border-white/12">
          <p className="max-w-lg font-sans text-[14px] leading-relaxed text-zinc-600 sm:text-[15px] dark:text-neutral-400">
            {description}
          </p>

          <dl className="flex flex-wrap items-baseline gap-x-7 gap-y-2 border-t border-[#DEDCD5]/80 pt-4 dark:border-white/10">
            <div className="flex items-baseline gap-2">
              <dd className="font-serif text-[1.6rem] font-semibold leading-none text-zinc-950 tabular-nums dark:text-white">
                {String(liveCount).padStart(2, "0")}
              </dd>
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-zinc-500 dark:text-neutral-400">
                Live
              </dt>
            </div>
            <div className="flex items-baseline gap-2">
              <dd className="font-serif text-[1.6rem] font-semibold leading-none text-zinc-950 tabular-nums dark:text-white">
                {String(upcomingCount).padStart(2, "0")}
              </dd>
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-zinc-500 dark:text-neutral-400">
                Upcoming
              </dt>
            </div>
            <div className="flex items-baseline gap-2">
              <dd className="font-serif text-[1.6rem] font-semibold leading-none text-[#027559] tabular-nums dark:text-[#03bf93]">
                {String(watchlistCount).padStart(2, "0")}
              </dd>
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#027559] dark:text-[#03bf93]">
                Watchlist
              </dt>
            </div>
          </dl>
        </div>
      </div>
    </header>
  );
}

function StatusBadge({ status, label }: { status: StyleProfile["status"]; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] ${
        status === "live"
          ? "bg-[#027559] !text-white dark:bg-[#03bf93] dark:!text-[#051410]"
          : "!bg-black/85 !text-white backdrop-blur-sm dark:!bg-white dark:!text-black"
      }`}
    >
      {status === "live" ? (
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      ) : null}
      {label}
    </span>
  );
}

/**
 * IMDb-inspired 2:3 movie poster card with quick Watchlist bookmark ribbon.
 */
function StylePosterCard({
  style,
  saved,
  onToggleWatchlist,
}: {
  style: StyleProfile;
  saved: boolean;
  onToggleWatchlist: () => void;
}) {
  return (
    <article className="group/poster flex h-full flex-col">
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-[#DEDCD5] bg-zinc-900 transition-colors duration-200 group-hover/poster:border-[#027559]/70 dark:border-white/12 dark:group-hover/poster:border-[#03bf93]/70">
        <Link
          href={`/drops/styles/${style.id}/`}
          aria-label={`Open ${style.title} style profile`}
          className="absolute inset-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#03bf93]"
        />
        <Image
          src={style.poster}
          alt={style.posterAlt}
          fill
          unoptimized
          sizes="(max-width: 639px) 50vw, (max-width: 1023px) 50vw, 25vw"
          className={`object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/poster:scale-[1.04] motion-reduce:transition-none ${
            style.posterPosition ?? "object-center"
          }`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/30"
        />

        {/* Top bar: entry code + Watchlist bookmark button */}
        <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
          <span className="rounded-md !bg-black/75 px-2 py-1 font-mono text-[9px] font-semibold tracking-[0.14em] !text-white/95 backdrop-blur-sm">
            {style.code}
          </span>
          <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? `Remove ${style.title} from Watchlist` : `Add ${style.title} to Watchlist`}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onToggleWatchlist();
            }}
            className={`pointer-events-auto inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full backdrop-blur-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#03bf93] ${
              saved
                ? "bg-[#03bf93] !text-[#051410]"
                : "!bg-black/70 !text-white hover:bg-[#03bf93] hover:!text-[#051410]"
            }`}
          >
            <StoreIcon name={saved ? "check" : "plus"} size={14} />
          </button>
        </div>

        {/* Bottom poster title block */}
        <div className="pointer-events-none absolute inset-x-3.5 bottom-3.5 z-10">
          <StatusBadge status={style.status} label={style.statusLabel} />
          <h3 className="mt-2 font-serif text-[clamp(1.45rem,2.4vw,1.95rem)] font-medium leading-[1.0] tracking-[-0.015em] !text-white">
            {style.title}
          </h3>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] !text-white/75">
            {style.releaseWindow} · {style.fabricWeight}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-1 flex-col justify-between gap-2 px-0.5">
        <p className="line-clamp-2 font-sans text-[12.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
          {style.tagline}
        </p>
        <Link
          href={`/drops/styles/${style.id}/`}
          className="inline-flex w-fit items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#027559] transition-opacity hover:opacity-80 dark:text-[#03bf93]"
        >
          <span>Open Style Profile</span>
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-150 group-hover/poster:translate-x-0.5 motion-reduce:transition-none"
          >
            →
          </span>
        </Link>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// 1. LATEST DROP PAGE (/drops/latest/) — Full-Bleed Cinema Billboard & Slate
// ---------------------------------------------------------------------------
export function LatestDropPage() {
  const { watchlist, toggle } = useStyleWatchlist();
  const [selectedGenre, setSelectedGenre] = useState<string>("All");
  const liveStyles = styleProfiles.filter((style) => style.status === "live");
  const upcomingStyles = styleProfiles.filter((style) => style.status === "upcoming");
  const [spotlightId, setSpotlightId] = useState<string>(liveStyles[0]?.id ?? "");

  const spotlight =
    liveStyles.find((style) => style.id === spotlightId) ?? liveStyles[0];
  const liveGenres = Array.from(new Set(liveStyles.flatMap((style) => style.genres)));

  const filteredStyles = liveStyles.filter((style) => {
    if (selectedGenre === "All") return true;
    if (selectedGenre === "Watchlist") return watchlist.includes(style.id);
    return style.genres.includes(selectedGenre);
  });

  return (
    <div className="w-full pb-16 lg:pb-24">
      <DropsMasthead
        activeTab="latest"
        eyebrow="Launchpad · Now Showing"
        title="Latest styles."
        description="Every Classified. drop indexed like a cinema title profile — silhouette, fabric specs, story chapters, stills, and live status."
        watchlistCount={watchlist.length}
      />

      {/* Full-Bleed Interactive Screening Billboard */}
      {spotlight ? (
        <section
          aria-label="Featured style spotlight"
          className="relative w-full overflow-hidden border-b border-white/10 !bg-[#0f0f0f] !text-white"
        >
          <Image
            key={spotlight.backdrop}
            src={spotlight.backdrop}
            alt={spotlight.backdropAlt}
            fill
            unoptimized
            sizes="100vw"
            className={`mega-img-enter object-cover opacity-32 ${
              spotlight.backdropPosition ?? "object-center"
            }`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/96 via-[#0a0a0a]/80 to-[#0a0a0a]/85"
          />

          {/* Ghosted oversized entry number */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 right-6 hidden select-none font-serif text-[clamp(8rem,18vw,17rem)] font-medium leading-none tracking-[-0.06em] !text-white/[0.045] xl:block"
          >
            {spotlight.code.replace("ST-", "")}
          </span>

          <div className="relative z-10 grid w-full gap-8 px-4 py-10 sm:px-8 sm:py-12 lg:grid-cols-[220px_minmax(0,1fr)_280px] lg:items-center lg:gap-10 lg:py-14 xl:grid-cols-[250px_minmax(0,1fr)_320px] xl:px-16">
            {/* Poster */}
            <Link
              href={`/drops/styles/${spotlight.id}/`}
              aria-label={`Open ${spotlight.title} profile`}
              className="group/billboardposter relative mx-auto aspect-[2/3] w-[200px] overflow-hidden rounded-2xl border border-white/15 bg-zinc-900 shadow-2xl sm:w-[220px] lg:mx-0 lg:w-full"
            >
              <Image
                key={spotlight.poster}
                src={spotlight.poster}
                alt={spotlight.posterAlt}
                fill
                unoptimized
                sizes="250px"
                className={`mega-img-enter object-cover transition-transform duration-500 group-hover/billboardposter:scale-[1.04] motion-reduce:transition-none ${
                  spotlight.posterPosition ?? "object-center"
                }`}
              />
            </Link>

            {/* Center spotlight details */}
            <div key={spotlight.id} className="mega-content-enter max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge status={spotlight.status} label={spotlight.statusLabel} />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] !text-zinc-300">
                  {spotlight.code} · {spotlight.batchLabel}
                </span>
              </div>
              <h2 className="mt-3 font-serif text-[clamp(2.4rem,5.2vw,4.35rem)] font-medium leading-[0.94] tracking-[-0.025em] !text-white">
                {spotlight.title}
              </h2>
              <p className="mt-2.5 font-sans text-[15px] italic !text-[#03bf93]">
                &ldquo;{spotlight.tagline}&rdquo;
              </p>
              <p className="mt-3.5 max-w-xl font-sans text-[14px] leading-relaxed !text-zinc-200 sm:text-[15px]">
                {spotlight.synopsis}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                {spotlight.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-white/25 bg-white/[0.04] px-3 py-1 font-sans text-[10.5px] font-medium !text-white"
                  >
                    {genre}
                  </span>
                ))}
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] !text-zinc-300">
                  {spotlight.fabricWeight} · {spotlight.featuredProductIds.length} Pieces
                </span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={`/drops/styles/${spotlight.id}/`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full !bg-white px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-black transition-colors hover:!bg-zinc-200"
                >
                  <span>Open Style Profile</span>
                  <StoreIcon name="arrow-right" size={14} />
                </Link>
                <WatchlistButton
                  saved={watchlist.includes(spotlight.id)}
                  onToggle={() => toggle(spotlight.id)}
                  tone="onDark"
                  label={spotlight.title}
                />
              </div>
            </div>

            {/* Right interactive "Now Showing" slate switcher */}
            <div className="rounded-2xl border border-white/12 bg-black/45 p-2.5 backdrop-blur-md">
              <p className="px-2.5 pb-2 pt-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.2em] !text-zinc-400">
                Up on the slate
              </p>
              <ul className="space-y-1" role="list">
                {liveStyles.map((item) => {
                  const isCurrent = item.id === spotlight.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setSpotlightId(item.id)}
                        className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors duration-150 ${
                          isCurrent
                            ? "bg-white/[0.12] !text-white"
                            : "bg-transparent !text-zinc-300 hover:bg-white/[0.06] hover:!text-white"
                        }`}
                      >
                        <div className="relative aspect-[2/3] w-9 shrink-0 overflow-hidden rounded-md bg-zinc-800">
                          <Image
                            src={item.poster}
                            alt=""
                            fill
                            unoptimized
                            sizes="36px"
                            className={`object-cover ${item.posterPosition ?? "object-center"}`}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-[9px] uppercase tracking-[0.14em] !text-[#03bf93]">
                            {item.code}
                          </p>
                          <p className="truncate font-serif text-[1.1rem] font-medium leading-tight !text-white">
                            {item.title}
                          </p>
                        </div>
                        {isCurrent ? (
                          <span aria-hidden="true" className="text-xs !text-[#03bf93]">
                            ●
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      {/* 2:3 Style Posters Grid */}
      <section className="w-full px-4 pt-12 sm:px-8 lg:pt-16 xl:px-16">
        <div className="flex flex-col gap-4 border-b border-[#DEDCD5] pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-white/12">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#027559] dark:text-[#03bf93]">
              Full Poster Slate
            </p>
            <h2 className="mt-1.5 font-serif text-[clamp(1.9rem,3.4vw,2.7rem)] font-medium leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
              Active style profiles.
            </h2>
          </div>

          <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto pb-0.5">
            {["All", ...liveGenres, "Watchlist"].map((genre) => {
              const active = selectedGenre === genre;
              return (
                <button
                  key={genre}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedGenre(genre)}
                  className={`min-h-8 shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors duration-150 ${
                    active
                      ? "!bg-black !text-white dark:!bg-white dark:!text-black"
                      : "border border-[#DEDCD5] text-zinc-700 hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-neutral-300 dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
                  }`}
                >
                  {genre}
                  {genre === "Watchlist" && watchlist.length > 0 ? ` (${watchlist.length})` : ""}
                </button>
              );
            })}
          </div>
        </div>

        {filteredStyles.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {filteredStyles.map((style) => (
              <StylePosterCard
                key={style.id}
                style={style}
                saved={watchlist.includes(style.id)}
                onToggleWatchlist={() => toggle(style.id)}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-[#DEDCD5] bg-black/[0.015] px-6 py-12 text-center dark:border-white/12 dark:bg-[#141414]">
            <p className="font-serif text-[1.6rem] text-zinc-950 dark:text-white">
              No saved styles in this view yet.
            </p>
            <p className="mt-1.5 font-sans text-[13px] text-zinc-600 dark:text-neutral-400">
              Tap the <strong className="font-semibold">+</strong> badge on any poster to add it to
              your Watchlist.
            </p>
            <button
              type="button"
              onClick={() => setSelectedGenre("All")}
              className="mt-5 inline-flex min-h-9 cursor-pointer items-center rounded-full !bg-black px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] !text-white dark:!bg-white dark:!text-black"
            >
              Show all styles
            </button>
          </div>
        )}
      </section>

      {/* Bottom full-width preview band linking into Upcoming Slate */}
      {upcomingStyles.length > 0 ? (
        <section className="mt-16 w-full border-y border-white/10 !bg-[#111111] px-4 py-10 !text-white sm:px-8 lg:mt-20 xl:px-16">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-lg">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] !text-[#03bf93]">
                Coming Soon · Wave 02
              </p>
              <h2 className="mt-2 font-serif text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.0] !text-white">
                Next on the slate.
              </h2>
              <p className="mt-2.5 font-sans text-[13.5px] leading-relaxed !text-zinc-300">
                Two upcoming style profiles are queued pending final QC inspection. Preview their
                silhouettes or save them to your Watchlist.
              </p>
              <Link
                href="/drops/upcoming/"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full !bg-white px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-black transition-colors hover:!bg-zinc-200"
              >
                <span>View Upcoming Slate</span>
                <StoreIcon name="arrow-right" size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:w-fit">
              {upcomingStyles.map((item) => (
                <Link
                  key={item.id}
                  href={`/drops/styles/${item.id}/`}
                  className="group/next flex w-full items-center gap-3.5 rounded-2xl border border-white/12 bg-white/[0.04] p-2.5 pr-4 transition-colors hover:border-[#03bf93]/70 sm:w-[270px]"
                >
                  <div className="relative aspect-[2/3] w-14 shrink-0 overflow-hidden rounded-lg bg-zinc-900">
                    <Image
                      src={item.poster}
                      alt={item.posterAlt}
                      fill
                      unoptimized
                      sizes="56px"
                      className={`object-cover transition-transform duration-300 group-hover/next:scale-[1.06] motion-reduce:transition-none ${
                        item.posterPosition ?? "object-center"
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] uppercase tracking-[0.14em] !text-[#03bf93]">
                      {item.code} · {item.releaseWindow}
                    </p>
                    <p className="mt-0.5 truncate font-serif text-[1.2rem] font-medium !text-white">
                      {item.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. UPCOMING DROPS PAGE (/drops/upcoming/) — Alternating Screening Spreads
// ---------------------------------------------------------------------------
export function UpcomingDropsPage() {
  const { watchlist, toggle } = useStyleWatchlist();
  const upcomingStyles = styleProfiles.filter((style) => style.status === "upcoming");

  return (
    <div className="w-full pb-16 lg:pb-24">
      <DropsMasthead
        activeTab="upcoming"
        eyebrow="Launchpad · In Preview"
        title="Upcoming styles."
        description="Upcoming style profiles queued ahead of launch. Save any title to your Watchlist while production clears final quality inspection."
        watchlistCount={watchlist.length}
      />

      <div className="w-full divide-y divide-[#DEDCD5] dark:divide-white/12">
        {upcomingStyles.map((style, index) => {
          const castProducts = getStyleProducts(style);
          const reverseOnDesktop = index % 2 === 1;
          return (
            <article
              key={style.id}
              className="relative grid w-full gap-8 overflow-hidden px-4 py-10 sm:px-8 sm:py-14 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-center lg:gap-14 xl:px-16"
            >
              {/* Subtle oversized entry number behind copy */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-6 top-4 hidden select-none font-serif text-[clamp(7rem,14vw,13rem)] font-medium leading-none tracking-[-0.06em] text-black/[0.035] lg:block dark:text-white/[0.035]"
              >
                {style.code.replace("ST-", "")}
              </span>

              <Link
                href={`/drops/styles/${style.id}/`}
                className={`group/poster relative mx-auto aspect-[2/3] w-full max-w-[320px] overflow-hidden rounded-2xl border border-[#DEDCD5] bg-zinc-900 shadow-lg lg:mx-0 lg:max-w-none dark:border-white/12 ${
                  reverseOnDesktop ? "lg:order-2" : ""
                }`}
              >
                <Image
                  src={style.poster}
                  alt={style.posterAlt}
                  fill
                  unoptimized
                  sizes="(max-width: 1023px) 320px, 340px"
                  className={`object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/poster:scale-[1.035] motion-reduce:transition-none ${
                    style.posterPosition ?? "object-center"
                  }`}
                />
                <div className="absolute left-3.5 top-3.5">
                  <StatusBadge status={style.status} label={style.statusLabel} />
                </div>
              </Link>

              <div className={`relative z-10 max-w-3xl ${reverseOnDesktop ? "lg:order-1" : ""}`}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#027559] dark:text-[#03bf93]">
                  <span>{style.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{style.batchLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>Window: {style.releaseWindow}</span>
                </div>

                <h2 className="mt-2.5 font-serif text-[clamp(2.2rem,4.4vw,3.6rem)] font-medium leading-[0.98] tracking-[-0.025em] text-zinc-950 dark:text-white">
                  {style.title}
                </h2>
                <p className="mt-2 font-sans text-[14.5px] italic text-zinc-500 dark:text-neutral-400">
                  &ldquo;{style.tagline}&rdquo;
                </p>
                <p className="mt-3.5 font-sans text-[14.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                  {style.synopsis}
                </p>

                <dl className="mt-6 grid gap-x-8 gap-y-3 border-y border-[#DEDCD5] py-4 text-[13px] sm:grid-cols-3 dark:border-white/10">
                  <div>
                    <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-zinc-500 dark:text-neutral-500">
                      Studio
                    </dt>
                    <dd className="mt-0.5 font-medium text-zinc-950 dark:text-white">
                      {style.studio}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-zinc-500 dark:text-neutral-500">
                      Fabric
                    </dt>
                    <dd className="mt-0.5 font-medium text-zinc-950 dark:text-white">
                      {style.fabricWeight}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-zinc-500 dark:text-neutral-500">
                      Silhouette
                    </dt>
                    <dd className="mt-0.5 font-medium text-zinc-950 dark:text-white">
                      {style.silhouette}
                    </dd>
                  </div>
                </dl>

                {/* Preview cast strip */}
                <div className="mt-5 flex items-center gap-2.5">
                  <div className="flex -space-x-2">
                    {castProducts.slice(0, 4).map((product) => (
                      <div
                        key={product.id}
                        className="relative h-11 w-9 overflow-hidden rounded-md border-2 border-white bg-zinc-200 dark:border-[#080808] dark:bg-zinc-800"
                      >
                        <Image
                          src={product.image}
                          alt=""
                          fill
                          unoptimized
                          sizes="36px"
                          className="object-cover object-top"
                        />
                      </div>
                    ))}
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-neutral-400">
                    {castProducts.length} preview silhouettes in queue
                  </p>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href={`/drops/styles/${style.id}/`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full !bg-black px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
                  >
                    <span>Open Style Profile</span>
                    <StoreIcon name="arrow-right" size={14} />
                  </Link>
                  <WatchlistButton
                    saved={watchlist.includes(style.id)}
                    onToggle={() => toggle(style.id)}
                    label={style.title}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Full-width bottom notice */}
      <div className="w-full border-y border-white/10 !bg-[#111111] px-4 py-10 !text-white sm:px-8 xl:px-16">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] !text-[#03bf93]">
              Release Notice
            </p>
            <p className="mt-2 font-serif text-[clamp(1.7rem,3vw,2.4rem)] font-medium leading-[1.06] !text-white">
              Exact launch dates drop once quality check clears.
            </p>
            <p className="mt-1.5 font-sans text-[13px] !text-zinc-300">
              Watchlist bookmarks stay saved locally in your browser; official announcements post on
              Classified. Streets.
            </p>
          </div>
          <Link
            href="/membership/"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full !bg-white px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-black transition-colors hover:!bg-zinc-200"
          >
            <span>Membership</span>
            <StoreIcon name="arrow-right" size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. DROP CALENDAR PAGE (/drops/calendar/) — Full-Width Sidebar + Slate Ledger
// ---------------------------------------------------------------------------
export function DropCalendarPage() {
  const { watchlist, toggle } = useStyleWatchlist();
  const [scope, setScope] = useState<"all" | "live" | "upcoming" | "watchlist">("all");

  const visibleProfiles = styleProfiles.filter((style) => {
    if (scope === "live") return style.status === "live";
    if (scope === "upcoming") return style.status === "upcoming";
    if (scope === "watchlist") return watchlist.includes(style.id);
    return true;
  });

  const groups = [
    {
      label: "Now Live · Drop 01",
      subtitle: "Active style profiles currently open in store",
      items: visibleProfiles.filter((s) => s.releaseGroup === "Now Live"),
    },
    {
      label: "Upcoming · Wave 02",
      subtitle: "Styles in preview — exact launch dates confirmed after final QC",
      items: visibleProfiles.filter((s) => s.releaseGroup === "Upcoming"),
    },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="w-full pb-16 lg:pb-24">
      <DropsMasthead
        activeTab="calendar"
        eyebrow="Launchpad · Release Calendar"
        title="Release calendar."
        description="Chronological release slate of every Classified. style profile — grouped by live status and upcoming batch window, with Watchlist bookmarking."
        watchlistCount={watchlist.length}
      />

      <div className="grid w-full gap-10 px-4 pt-10 sm:px-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12 xl:px-16">
        {/* Sticky Left Calendar Filter Rail */}
        <aside className="h-fit space-y-6 lg:sticky lg:top-24">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-neutral-400">
              Filter Slate
            </p>
            <div className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:items-stretch">
              {(
                [
                  { id: "all", label: "All Styles", count: styleProfiles.length },
                  {
                    id: "live",
                    label: "Now Live",
                    count: styleProfiles.filter((s) => s.status === "live").length,
                  },
                  {
                    id: "upcoming",
                    label: "Upcoming",
                    count: styleProfiles.filter((s) => s.status === "upcoming").length,
                  },
                  { id: "watchlist", label: "Watchlist", count: watchlist.length },
                ] as const
              ).map((item) => {
                const active = scope === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setScope(item.id)}
                    className={`flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] transition-colors duration-150 ${
                      active
                        ? "!bg-black !text-white dark:!bg-white dark:!text-black"
                        : "border border-[#DEDCD5] text-zinc-700 hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-neutral-300 dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="tabular-nums opacity-75">
                      {String(item.count).padStart(2, "0")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DEDCD5] bg-black/[0.015] p-4 dark:border-white/12 dark:bg-[#141414]">
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#027559] dark:text-[#03bf93]">
              Schedule Note
            </p>
            <p className="mt-2 font-sans text-[12.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
              We release in tight production batches rather than rigid monthly calendars. Exact drop
              dates post once final QC clears.
            </p>
          </div>
        </aside>

        {/* Right Full-Width Calendar Ledger */}
        <div>
          {groups.length > 0 ? (
            <div className="space-y-12">
              {groups.map((group) => (
                <section key={group.label}>
                  <div className="border-b border-[#DEDCD5] pb-3.5 dark:border-white/12">
                    <h2 className="font-serif text-[clamp(1.8rem,3vw,2.45rem)] font-medium leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
                      {group.label}.
                    </h2>
                    <p className="mt-1.5 font-sans text-[13px] text-zinc-500 dark:text-neutral-400">
                      {group.subtitle}
                    </p>
                  </div>

                  <ul className="divide-y divide-[#DEDCD5] dark:divide-white/10">
                    {group.items.map((style) => {
                      const saved = watchlist.includes(style.id);
                      const previewThumbs = getStyleProducts(style).slice(0, 3);
                      return (
                        <li
                          key={style.id}
                          className="grid grid-cols-[64px_56px_minmax(0,1fr)] items-center gap-4 py-5 transition-colors hover:bg-black/[0.015] sm:grid-cols-[88px_68px_minmax(0,1fr)_auto] sm:gap-6 sm:px-3 xl:grid-cols-[88px_72px_minmax(0,1fr)_auto_auto] dark:hover:bg-white/[0.025]"
                        >
                          {/* Window stamp */}
                          <div
                            className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center ${
                              style.status === "live"
                                ? "border-[#027559]/40 bg-[#027559]/[0.06] dark:border-[#03bf93]/40 dark:bg-[#03bf93]/10"
                                : "border-[#DEDCD5] bg-black/[0.02] dark:border-white/15 dark:bg-white/[0.04]"
                            }`}
                          >
                            <span
                              className={`font-mono text-[10px] font-bold uppercase tracking-[0.14em] ${
                                style.status === "live"
                                  ? "text-[#027559] dark:text-[#03bf93]"
                                  : "text-zinc-700 dark:text-neutral-200"
                              }`}
                            >
                              {style.status === "live" ? "LIVE" : "TBD"}
                            </span>
                            <span className="mt-0.5 font-mono text-[9.5px] text-zinc-500 dark:text-neutral-400">
                              {style.code}
                            </span>
                          </div>

                          {/* Mini 2:3 poster */}
                          <Link
                            href={`/drops/styles/${style.id}/`}
                            aria-label={`Open ${style.title} profile`}
                            className="group/thumb relative aspect-[2/3] w-[56px] overflow-hidden rounded-lg border border-[#DEDCD5] bg-zinc-900 sm:w-[68px] xl:w-[72px] dark:border-white/12"
                          >
                            <Image
                              src={style.poster}
                              alt={style.posterAlt}
                              fill
                              unoptimized
                              sizes="72px"
                              className={`object-cover transition-transform duration-300 group-hover/thumb:scale-[1.06] motion-reduce:transition-none ${
                                style.posterPosition ?? "object-center"
                              }`}
                            />
                          </Link>

                          {/* Style summary */}
                          <div className="min-w-0">
                            <Link
                              href={`/drops/styles/${style.id}/`}
                              className="font-serif text-[clamp(1.35rem,2.4vw,1.85rem)] font-medium leading-tight tracking-[-0.015em] text-zinc-950 transition-colors hover:text-[#027559] dark:text-white dark:hover:text-[#03bf93]"
                            >
                              {style.title}
                            </Link>
                            <p className="mt-0.5 line-clamp-2 font-sans text-[12.5px] leading-snug text-zinc-600 dark:text-neutral-400">
                              {style.logline}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-zinc-500 dark:text-neutral-500">
                              <span>{style.genres.join(" · ")}</span>
                              <span aria-hidden="true">/</span>
                              <span>{style.fabricWeight}</span>
                            </div>
                            <div className="mt-2.5 flex items-center gap-2 sm:hidden">
                              <WatchlistButton
                                saved={saved}
                                onToggle={() => toggle(style.id)}
                                compact
                                label={style.title}
                              />
                            </div>
                          </div>

                          {/* XL cast thumbnail peek */}
                          <div className="hidden items-center gap-1.5 xl:flex">
                            {previewThumbs.map((product) => (
                              <Link
                                key={product.id}
                                href={`/product/${product.id}/`}
                                title={product.name}
                                className="relative h-12 w-10 overflow-hidden rounded-md border border-[#DEDCD5] bg-zinc-100 transition-transform hover:-translate-y-0.5 dark:border-white/10 dark:bg-zinc-900"
                              >
                                <Image
                                  src={product.image}
                                  alt={product.imageAlt}
                                  fill
                                  unoptimized
                                  sizes="40px"
                                  className="object-cover object-top"
                                />
                              </Link>
                            ))}
                          </div>

                          {/* Desktop actions */}
                          <div className="hidden sm:flex sm:items-center sm:gap-2.5">
                            <WatchlistButton
                              saved={saved}
                              onToggle={() => toggle(style.id)}
                              compact
                              label={style.title}
                            />
                            <Link
                              href={`/drops/styles/${style.id}/`}
                              aria-label={`View ${style.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DEDCD5] text-sm text-zinc-700 transition-colors hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-neutral-200 dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
                            >
                              →
                            </Link>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#DEDCD5] bg-black/[0.015] px-6 py-14 text-center dark:border-white/12 dark:bg-[#141414]">
              <p className="font-serif text-[1.6rem] text-zinc-950 dark:text-white">
                Your Watchlist is empty.
              </p>
              <p className="mt-1.5 font-sans text-[13px] text-zinc-600 dark:text-neutral-400">
                Bookmark any style profile to track its release window here.
              </p>
              <button
                type="button"
                onClick={() => setScope("all")}
                className="mt-5 inline-flex min-h-9 cursor-pointer items-center rounded-full !bg-black px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] !text-white dark:!bg-white dark:!text-black"
              >
                View full calendar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. RELEASE STORIES PAGE (/drops/stories/) — Asymmetric Magazine Spreads
// ---------------------------------------------------------------------------
export function ReleaseStoriesPage() {
  const { watchlist } = useStyleWatchlist();
  const [lead, ...rest] = styleProfiles;

  return (
    <div className="w-full pb-16 lg:pb-24">
      <DropsMasthead
        activeTab="stories"
        eyebrow="Launchpad · Style Stories"
        title="Release stories."
        description="The narrative behind every silhouette — fabric weight choices, Dhaka city backdrops, finishing details, and how each style earns its slot on the slate."
        watchlistCount={watchlist.length}
      />

      <div className="w-full px-4 pt-10 sm:px-8 lg:pt-12 xl:px-16">
        {/* Full-width lead magazine spread */}
        {lead ? (
          <Link
            href={`/drops/styles/${lead.id}/#story`}
            className="group grid overflow-hidden rounded-2xl border border-[#DEDCD5] bg-black/[0.015] transition-colors duration-200 hover:border-[#027559]/60 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)] dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900 lg:aspect-auto lg:min-h-[440px]">
              <Image
                src={lead.storyImage}
                alt={lead.storyImageAlt}
                fill
                unoptimized
                sizes="(max-width: 1023px) 100vw, 68vw"
                className={`object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transition-none ${
                  lead.backdropPosition ?? "object-center"
                }`}
              />
            </div>
            <div className="relative flex flex-col justify-between p-6 sm:p-8 lg:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusBadge status={lead.status} label={lead.statusLabel} />
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#027559] dark:text-[#03bf93]">
                    {lead.code} · Lead Feature
                  </span>
                </div>
                <h2 className="mt-4 font-serif text-[clamp(2.2rem,3.8vw,3.3rem)] font-medium leading-[0.98] tracking-[-0.025em] text-zinc-950 dark:text-white">
                  {lead.title}
                </h2>
                <p className="mt-2 font-sans text-[14px] italic text-zinc-500 dark:text-neutral-400">
                  &ldquo;{lead.tagline}&rdquo;
                </p>
                <p className="mt-4 font-sans text-[14px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                  {lead.synopsis}
                </p>
                <p className="mt-5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-zinc-500 dark:text-neutral-500">
                  {lead.storyChapters.length} Chapters · {lead.stills.length} Stills · {lead.origin}
                </p>
              </div>
              <span className="mt-8 inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#027559] dark:text-[#03bf93]">
                <span>Read Style Story</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
                >
                  →
                </span>
              </span>
            </div>
          </Link>
        ) : null}

        {/* Asymmetric editorial grid (2 + 3 feel balanced at full width) */}
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((style, idx) => (
            <Link
              key={style.id}
              href={`/drops/styles/${style.id}/#story`}
              className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-[#DEDCD5] bg-black/[0.015] transition-colors duration-200 hover:border-[#027559]/60 dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60 ${
                idx === 3 ? "lg:col-span-2 lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]" : ""
              }`}
            >
              <div
                className={`relative aspect-[16/10] w-full overflow-hidden bg-zinc-900 ${
                  idx === 3 ? "lg:aspect-auto lg:h-full lg:min-h-[290px]" : ""
                }`}
              >
                <Image
                  src={style.storyImage}
                  alt={style.storyImageAlt}
                  fill
                  unoptimized
                  sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 35vw"
                  className="object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] motion-reduce:transition-none"
                />
                <div className="absolute left-3 top-3">
                  <StatusBadge status={style.status} label={style.statusLabel} />
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#027559] dark:text-[#03bf93]">
                    {style.code} · {style.genres[0]} · {style.storyChapters.length} Chapters
                  </p>
                  <h2 className="mt-2 font-serif text-[clamp(1.6rem,2.6vw,2.15rem)] font-medium leading-[1.05] tracking-[-0.02em] text-zinc-950 dark:text-white">
                    {style.title}
                  </h2>
                  <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                    {style.storyChapters[0]?.body ?? style.logline}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#027559] dark:text-[#03bf93]">
                  <span>Read Story &amp; Profile</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
                  >
                    →
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Lightbox for IMDb-style Stills Gallery
// ---------------------------------------------------------------------------
function StillsLightbox({
  stills,
  activeIndex,
  onClose,
  onChangeIndex,
}: {
  stills: StyleStill[];
  activeIndex: number;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}) {
  const current = stills[activeIndex];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onChangeIndex((activeIndex + 1) % stills.length);
      if (event.key === "ArrowLeft")
        onChangeIndex((activeIndex - 1 + stills.length) % stills.length);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, onChangeIndex, onClose, stills.length]);

  if (!current) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.caption}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-black/92 p-4 backdrop-blur-md sm:p-8"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="mb-4 flex w-full max-w-4xl items-center justify-between gap-4">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] !text-zinc-300">
          {String(activeIndex + 1).padStart(2, "0")} / {String(stills.length).padStart(2, "0")} ·{" "}
          {current.caption}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close still viewer"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 !text-white transition-colors hover:border-[#03bf93] hover:!text-[#03bf93]"
        >
          <StoreIcon name="close" size={16} />
        </button>
      </div>

      <div className="relative aspect-[16/10] w-full max-w-4xl overflow-hidden rounded-2xl bg-[#111111]">
        <Image
          key={current.src}
          src={current.src}
          alt={current.alt}
          fill
          unoptimized
          sizes="(max-width: 1023px) 95vw, 900px"
          className={`mega-img-enter object-cover ${current.position ?? "object-center"}`}
        />
      </div>

      {stills.length > 1 ? (
        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex - 1 + stills.length) % stills.length)}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-4 font-mono text-[10px] uppercase tracking-[0.14em] !text-white transition-colors hover:border-[#03bf93] hover:!text-[#03bf93]"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % stills.length)}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-4 font-mono text-[10px] uppercase tracking-[0.14em] !text-white transition-colors hover:border-[#03bf93] hover:!text-[#03bf93]"
          >
            Next →
          </button>
        </div>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 5. IMDb-STYLE PROFILE PAGE (/drops/styles/[styleId]/)
// ---------------------------------------------------------------------------
export function StyleProfilePage({ style }: { style: StyleProfile }) {
  const currency = useCurrency();
  const { watchlist, toggle } = useStyleWatchlist();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const featuredProducts = getStyleProducts(style);
  const relatedStyles = styleProfiles.filter((item) => item.id !== style.id).slice(0, 4);
  const saved = watchlist.includes(style.id);
  const backHref = style.status === "live" ? "/drops/latest/" : "/drops/upcoming/";
  const backLabel = style.status === "live" ? "Latest Styles" : "Upcoming Styles";

  return (
    <div className="w-full pb-16 lg:pb-24">
      {/* Full-bleed IMDb cinematic profile header */}
      <section className="relative w-full overflow-hidden border-b border-white/10 !bg-[#0f0f0f] !text-white">
        <Image
          src={style.backdrop}
          alt=""
          fill
          unoptimized
          sizes="100vw"
          className={`object-cover opacity-22 ${style.backdropPosition ?? "object-center"}`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0b0b] via-[#0b0b0b]/85 to-[#0b0b0b]/72"
        />

        <div className="relative z-10 w-full px-4 pb-10 pt-6 sm:px-8 sm:pb-12 sm:pt-8 xl:px-16">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.16em] !text-zinc-400"
          >
            <Link href={backHref} className="transition-colors hover:!text-[#03bf93]">
              ← {backLabel}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="!text-white">{style.code}</span>
          </nav>

          {/* Top IMDb title row + right Status / Watchlist corner */}
          <div className="flex flex-col justify-between gap-4 border-b border-white/12 pb-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] !text-[#03bf93]">
                {style.code} · {style.batchLabel}
              </p>
              <h1 className="mt-2 font-serif text-[clamp(2.6rem,6vw,4.8rem)] font-medium leading-[0.92] tracking-[-0.03em] !text-white">
                {style.title}
              </h1>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.12em] !text-zinc-300">
                <span>{style.releaseWindow}</span>
                <span aria-hidden="true" className="!text-zinc-600">
                  •
                </span>
                <span>{style.fabricWeight}</span>
                <span aria-hidden="true" className="!text-zinc-600">
                  •
                </span>
                <span>{style.origin}</span>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3 md:justify-end">
              <div className="rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2 text-left md:text-right">
                <p className="font-mono text-[8.5px] uppercase tracking-[0.18em] !text-zinc-400">
                  Release Status
                </p>
                <p
                  className={`mt-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] ${
                    style.status === "live" ? "!text-[#03bf93]" : "!text-white"
                  }`}
                >
                  {style.statusLabel}
                </p>
              </div>
              <WatchlistButton
                saved={saved}
                onToggle={() => toggle(style.id)}
                tone="onDark"
                label={style.title}
              />
            </div>
          </div>

          {/* IMDb media split: 2:3 Poster + 16:9 Lead Campaign Frame */}
          <div className="mt-6 grid gap-4 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-5">
            <div className="relative mx-auto aspect-[2/3] w-[200px] overflow-hidden rounded-xl border border-white/15 bg-zinc-900 shadow-2xl md:mx-0 md:w-full">
              <Image
                src={style.poster}
                alt={style.posterAlt}
                fill
                unoptimized
                sizes="250px"
                className={`object-cover ${style.posterPosition ?? "object-center"}`}
              />
            </div>

            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              aria-label={`Open ${style.title} stills gallery`}
              className="group/still relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-xl border border-white/15 bg-zinc-900 text-left md:aspect-auto md:h-full md:min-h-[340px]"
            >
              <Image
                src={style.backdrop}
                alt={style.backdropAlt}
                fill
                unoptimized
                sizes="(max-width: 1023px) 100vw, 72vw"
                className={`object-cover transition-transform duration-500 ease-out group-hover/still:scale-[1.03] motion-reduce:transition-none ${
                  style.backdropPosition ?? "object-center"
                }`}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
              />
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full !bg-black/75 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] !text-white backdrop-blur-sm transition-colors group-hover/still:bg-[#03bf93] group-hover/still:!text-[#051410]">
                <span>{style.stills.length} Photos &amp; Stills</span>
                <span aria-hidden="true">→</span>
              </span>
            </button>
          </div>

          {/* Genres, synopsis & IMDb credit strip */}
          <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="max-w-3xl">
              <div className="flex flex-wrap gap-2">
                {style.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-white/25 bg-white/[0.06] px-3 py-1 font-sans text-[11px] font-medium !text-white"
                  >
                    {genre}
                  </span>
                ))}
              </div>
              <p className="mt-4 font-sans text-[14.5px] leading-relaxed !text-zinc-200 sm:text-[15.5px]">
                {style.logline} — {style.synopsis}
              </p>

              <dl className="mt-5 divide-y divide-white/10 border-t border-white/10 text-[13px]">
                <div className="flex flex-wrap gap-x-4 gap-y-1 py-2.5">
                  <dt className="font-semibold !text-white">Studio</dt>
                  <dd className="!text-zinc-300">
                    {style.studio} · {style.origin}
                  </dd>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 py-2.5">
                  <dt className="font-semibold !text-white">Materials</dt>
                  <dd className="!text-zinc-300">{style.materials.join(" · ")}</dd>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 py-2.5">
                  <dt className="font-semibold !text-white">Silhouette</dt>
                  <dd className="!text-zinc-300">{style.silhouette}</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap gap-2.5 lg:flex-col lg:items-stretch">
              <a
                href="#cast"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full !bg-white px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-black transition-colors hover:!bg-zinc-200"
              >
                <span>{style.status === "live" ? "Featured Pieces" : "Preview Pieces"}</span>
                <StoreIcon name="arrow-right" size={14} />
              </a>
              <a
                href="#story"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/25 px-5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] !text-white transition-colors hover:border-[#03bf93] hover:!text-[#03bf93]"
              >
                Read Story
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Main two-column IMDb profile body aligned with header */}
      <div className="grid w-full gap-10 px-4 pt-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12 xl:px-16">
        <div className="space-y-14">
          {/* Photos / Stills Gallery */}
          <section id="stills" className="scroll-mt-24">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#027559] dark:text-[#03bf93]">
                  Photos &amp; Stills
                </p>
                <h2 className="mt-1.5 font-serif text-[clamp(1.85rem,3.4vw,2.5rem)] font-medium leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white">
                  Visual frames.
                </h2>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500 dark:text-neutral-400">
                {String(style.stills.length).padStart(2, "0")} Frames
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {style.stills.map((still, index) => (
                <button
                  key={still.src}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="group/frame flex cursor-pointer flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#DEDCD5] bg-zinc-900 dark:border-white/12">
                    <Image
                      src={still.src}
                      alt={still.alt}
                      fill
                      unoptimized
                      sizes="(max-width: 639px) 100vw, 28vw"
                      className={`object-cover transition-transform duration-300 group-hover/frame:scale-[1.05] motion-reduce:transition-none ${
                        still.position ?? "object-center"
                      }`}
                    />
                  </div>
                  <span className="mt-2 font-mono text-[10px] text-zinc-600 transition-colors group-hover/frame:text-[#027559] dark:text-neutral-400 dark:group-hover/frame:text-[#03bf93]">
                    {still.caption}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Storyline / Chapters */}
          <section id="story" className="scroll-mt-24 border-t border-[#DEDCD5] pt-10 dark:border-white/12">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#027559] dark:text-[#03bf93]">
              Storyline &amp; Notes
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.85rem,3.4vw,2.6rem)] font-medium leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white">
              The story behind {style.title}
            </h2>
            <p className="mt-3 font-sans text-[14px] italic text-zinc-500 dark:text-neutral-400">
              Tagline: &ldquo;{style.tagline}&rdquo;
            </p>
            <p className="mt-3 max-w-3xl font-sans text-[14.5px] leading-7 text-zinc-700 dark:text-neutral-300">
              {style.synopsis}
            </p>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {style.storyChapters.map((chapter) => (
                <article
                  key={chapter.number}
                  className="rounded-2xl border border-[#DEDCD5] bg-black/[0.015] p-6 dark:border-white/12 dark:bg-[#141414]"
                >
                  <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#027559] dark:text-[#03bf93]">
                    CHAPTER {chapter.number}
                  </p>
                  <h3 className="mt-2 font-serif text-[1.5rem] font-medium leading-tight text-zinc-950 dark:text-white">
                    {chapter.heading}.
                  </h3>
                  <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                    {chapter.body}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Cast / Featured Pieces in this Style */}
          <section id="cast" className="scroll-mt-24 border-t border-[#DEDCD5] pt-10 dark:border-white/12">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#027559] dark:text-[#03bf93]">
              Featured Cast
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.85rem,3.4vw,2.6rem)] font-medium leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white">
              Pieces in this style.
            </h2>

            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4">
              {featuredProducts.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.id}/`}
                  className="group/piece flex flex-col"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#DEDCD5] bg-zinc-100 dark:border-white/12 dark:bg-[#141414]">
                    <Image
                      src={product.image}
                      alt={product.imageAlt}
                      fill
                      unoptimized
                      sizes="(max-width: 639px) 50vw, 22vw"
                      className="object-cover object-top transition-transform duration-300 group-hover/piece:scale-[1.04] motion-reduce:transition-none"
                    />
                    {product.comingSoon ? (
                      <span className="pointer-events-none absolute left-2 top-2 rounded !bg-black/80 px-1.5 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.1em] !text-white">
                        Preview
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2.5 font-sans text-[12.5px] font-medium leading-snug text-zinc-950 transition-colors group-hover/piece:text-[#027559] dark:text-white dark:group-hover/piece:text-[#03bf93]">
                    {product.name}
                  </p>
                  {product.categoryLabel ? (
                    <p className="mt-0.5 truncate font-sans text-[11px] text-zinc-500 dark:text-neutral-400">
                      as {product.categoryLabel}
                    </p>
                  ) : null}
                  <p className="mt-0.5 font-sans text-[11.5px] font-medium text-zinc-700 tabular-nums dark:text-neutral-300">
                    {product.comingSoon
                      ? "Coming Soon"
                      : formatCurrencyPrice(product.price ?? 0, currency)}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Right Sidebar: IMDb Details Fact Sheet */}
        <aside className="h-fit rounded-2xl border border-[#DEDCD5] bg-black/[0.015] p-5 sm:p-6 lg:sticky lg:top-24 dark:border-white/12 dark:bg-[#141414]">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#027559] dark:text-[#03bf93]">
            Style Details
          </p>
          <dl className="mt-4 divide-y divide-[#DEDCD5] text-[13px] dark:divide-white/10">
            {[
              { label: "Entry Code", value: style.code },
              { label: "Status", value: style.statusLabel },
              { label: "Release Window", value: style.releaseWindow },
              { label: "Release Note", value: style.statusDetail },
              { label: "Batch", value: style.batchLabel },
              { label: "Colorways", value: style.colorways.join(", ") },
              { label: "Silhouette", value: style.silhouette },
              { label: "Primary Fabric", value: style.fabricWeight },
              { label: "Origin", value: style.origin },
              { label: "Featured Pieces", value: String(featuredProducts.length) },
            ].map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-4 py-3">
                <dt className="shrink-0 font-sans text-zinc-500 dark:text-neutral-400">
                  {row.label}
                </dt>
                <dd className="text-right font-sans font-medium text-zinc-950 dark:text-white">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 flex flex-col gap-2.5">
            <WatchlistButton
              saved={saved}
              onToggle={() => toggle(style.id)}
              label={style.title}
            />
            <Link
              href="/drops/calendar/"
              className="flex h-11 w-full items-center justify-center rounded-full border border-[#DEDCD5] font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-900 transition-colors hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-white dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
            >
              View Release Calendar
            </Link>
          </div>
        </aside>
      </div>

      {/* More like this strip */}
      <section className="mt-16 w-full border-t border-[#DEDCD5] px-4 pt-12 sm:px-8 xl:px-16 dark:border-white/12">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-[clamp(1.75rem,3vw,2.4rem)] font-medium leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
            More like this.
          </h2>
          <Link
            href="/drops/latest/"
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#027559] hover:opacity-80 dark:text-[#03bf93]"
          >
            All Styles →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
          {relatedStyles.map((item) => (
            <StylePosterCard
              key={item.id}
              style={item}
              saved={watchlist.includes(item.id)}
              onToggleWatchlist={() => toggle(item.id)}
            />
          ))}
        </div>
      </section>

      {lightboxIndex !== null ? (
        <StillsLightbox
          stills={style.stills}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
        />
      ) : null}
    </div>
  );
}
