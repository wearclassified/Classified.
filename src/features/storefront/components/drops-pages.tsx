"use client";

import Image from "next/image";
import Link from "next/link";
import { formatCurrencyPrice, useCurrency } from "../currency";
import {
  getStyleProducts,
  styleProfiles,
  type StyleProfile,
} from "../data/styles";
import { StoreIcon } from "./store-icon";

const DROP_TABS = [
  { id: "latest", label: "Latest Drop", href: "/drops/latest/" },
  { id: "upcoming", label: "Upcoming Drops", href: "/drops/upcoming/" },
  { id: "calendar", label: "Drop Calendar", href: "/drops/calendar/" },
  { id: "stories", label: "Release Stories", href: "/drops/stories/" },
] as const;

type DropTabId = (typeof DROP_TABS)[number]["id"];

function DropsHeader({
  activeTab,
  eyebrow,
  title,
  description,
  statLabel,
  statValue,
}: {
  activeTab: DropTabId;
  eyebrow: string;
  title: string;
  description: string;
  statLabel?: string;
  statValue?: string;
}) {
  return (
    <>
      <Link
        href="/shop/"
        className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-600 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93]"
      >
        <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
          ←
        </span>
        <span>Back to Store</span>
      </Link>

      {/* Launchpad section tabs */}
      <nav
        aria-label="Launchpad pages"
        className="scrollbar-hide mt-6 flex items-center gap-2 overflow-x-auto border-b border-[#DEDCD5] pb-4 dark:border-white/12 sm:mt-7"
      >
        {DROP_TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-full px-4 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93] ${
                isActive
                  ? "!bg-black !text-white dark:!bg-white dark:!text-black"
                  : "border border-[#DEDCD5] bg-transparent text-zinc-700 hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-neutral-300 dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      {/* Eyebrow, serif heading & count */}
      <div className="mt-8 flex flex-col gap-5 sm:mt-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl">
          <p className="font-sans text-[10px] font-medium uppercase tracking-[0.26em] text-[#027559] dark:text-[#03bf93]">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-serif text-[clamp(2.6rem,6.5vw,4.75rem)] font-medium leading-[0.92] tracking-[-0.03em] text-zinc-950 dark:text-white">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl font-sans text-[14.5px] leading-relaxed text-zinc-600 sm:text-[15.5px] sm:leading-7 dark:text-neutral-400">
            {description}
          </p>
        </div>

        {statLabel && statValue ? (
          <div className="shrink-0 rounded-2xl border border-[#DEDCD5] bg-black/[0.02] px-5 py-3.5 text-left sm:text-right dark:border-white/12 dark:bg-[#141414]">
            <p className="font-mono text-[9.5px] font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-neutral-400">
              {statLabel}
            </p>
            <p className="mt-1 font-serif text-[2rem] font-semibold leading-none text-zinc-950 tabular-nums dark:text-white">
              {statValue}
            </p>
          </div>
        ) : null}
      </div>
    </>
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
 * Movie-poster style card used across Launchpad pages. Links exclusively to
 * the IMDb-inspired Style Profile page (/drops/styles/[id]/).
 */
function StylePosterCard({ style }: { style: StyleProfile }) {
  return (
    <Link
      href={`/drops/styles/${style.id}/`}
      className="group/poster flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93]"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-[#DEDCD5] bg-zinc-900 dark:border-white/12">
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
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/25"
        />

        {/* Top bar: entry code + status */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="rounded-md !bg-black/70 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.14em] !text-white/90 backdrop-blur-sm">
            {style.code}
          </span>
          <StatusBadge status={style.status} label={style.statusLabel} />
        </div>

        {/* Bottom poster title block */}
        <div className="absolute inset-x-3.5 bottom-3.5">
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] !text-white/75">
            {style.releaseWindow} · {style.fabricWeight}
          </p>
          <h3 className="mt-1 font-serif text-[clamp(1.35rem,2.4vw,1.8rem)] font-medium leading-[1.0] tracking-[-0.015em] !text-white">
            {style.title}
          </h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {style.genres.slice(0, 2).map((genre) => (
              <span
                key={genre}
                className="rounded-full border border-white/25 bg-black/35 px-2 py-0.5 font-sans text-[9.5px] font-medium !text-white/90 backdrop-blur-sm"
              >
                {genre}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-1 flex-col justify-between gap-2 px-0.5">
        <p className="line-clamp-2 font-sans text-[12.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
          {style.logline}
        </p>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#027559] transition-opacity group-hover/poster:opacity-80 dark:text-[#03bf93]">
          <span>Open Style Profile</span>
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-150 group-hover/poster:translate-x-0.5 motion-reduce:transition-none"
          >
            →
          </span>
        </span>
      </div>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// 1. LATEST DROP PAGE (/drops/latest/) — Style Slate (No 50-product grid)
// ---------------------------------------------------------------------------
export function LatestDropPage() {
  const liveStyles = styleProfiles.filter((style) => style.status === "live");
  const spotlight = liveStyles[0];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-12 lg:pb-24 lg:pt-14">
      <DropsHeader
        activeTab="latest"
        eyebrow="Launchpad · Now Showing"
        title="Latest styles."
        description="Every Classified. drop is documented as a style profile — silhouette, fabric story, release window, and the key pieces inside it. Browse the four active styles live now."
        statLabel="Live Styles"
        statValue={String(liveStyles.length).padStart(2, "0")}
      />

      {/* IMDb-style featured spotlight banner */}
      {spotlight ? (
        <Link
          href={`/drops/styles/${spotlight.id}/`}
          className="group relative mt-10 block overflow-hidden rounded-2xl !bg-[#111111] !text-white sm:mt-12"
        >
          <div className="relative grid gap-6 p-5 sm:p-8 lg:grid-cols-[190px_minmax(0,1fr)] lg:items-end lg:gap-8 lg:p-10">
            <Image
              src={spotlight.backdrop}
              alt={spotlight.backdropAlt}
              fill
              unoptimized
              sizes="100vw"
              className={`object-cover opacity-35 transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none ${
                spotlight.backdropPosition ?? "object-center"
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/95 via-[#0a0a0a]/80 to-[#0a0a0a]/55"
            />

            <div className="relative z-10 hidden aspect-[2/3] w-[190px] overflow-hidden rounded-xl border border-white/15 shadow-2xl lg:block">
              <Image
                src={spotlight.poster}
                alt={spotlight.posterAlt}
                fill
                unoptimized
                sizes="190px"
                className={`object-cover ${spotlight.posterPosition ?? "object-center"}`}
              />
            </div>

            <div className="relative z-10 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge status={spotlight.status} label={spotlight.statusLabel} />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] !text-zinc-300">
                  {spotlight.code} · Featured Style
                </span>
              </div>
              <h2 className="mt-3 font-serif text-[clamp(2.2rem,4.8vw,3.8rem)] font-medium leading-[0.96] tracking-[-0.025em] !text-white">
                {spotlight.title}
              </h2>
              <p className="mt-3 max-w-xl font-sans text-[14px] leading-relaxed !text-zinc-200 sm:text-[15px]">
                {spotlight.synopsis}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {spotlight.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-white/25 px-3 py-1 font-sans text-[10.5px] font-medium !text-white"
                  >
                    {genre}
                  </span>
                ))}
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] !text-zinc-300">
                  {spotlight.fabricWeight} · {spotlight.featuredProductIds.length} Key Pieces
                </span>
              </div>
              <span className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full !bg-white px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-black transition-colors group-hover:!bg-zinc-200">
                <span>Open Style Profile</span>
                <StoreIcon name="arrow-right" size={14} />
              </span>
            </div>
          </div>
        </Link>
      ) : null}

      {/* 2:3 Style Posters Grid */}
      <div className="mt-12 border-t border-[#DEDCD5] pt-8 dark:border-white/12">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-[clamp(1.75rem,3vw,2.4rem)] font-medium leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
            Active style profiles.
          </h2>
          <Link
            href="/drops/calendar/"
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#027559] hover:opacity-80 dark:text-[#03bf93]"
          >
            Release Calendar →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">
          {liveStyles.map((style) => (
            <StylePosterCard key={style.id} style={style} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. UPCOMING DROPS PAGE (/drops/upcoming/) — Coming Soon Style Slate
// ---------------------------------------------------------------------------
export function UpcomingDropsPage() {
  const upcomingStyles = styleProfiles.filter((style) => style.status === "upcoming");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-12 lg:pb-24 lg:pt-14">
      <DropsHeader
        activeTab="upcoming"
        eyebrow="Launchpad · In Preview"
        title="Upcoming styles."
        description="Styles currently locked in preview ahead of release. Open any poster for its design brief, release window, and queued silhouettes."
        statLabel="Queued"
        statValue={String(upcomingStyles.length).padStart(2, "0")}
      />

      <div className="mt-10 space-y-6 sm:mt-12 sm:space-y-8">
        {upcomingStyles.map((style) => (
          <article
            key={style.id}
            className="grid overflow-hidden rounded-2xl border border-[#DEDCD5] bg-black/[0.015] transition-colors duration-200 hover:border-[#027559]/60 md:grid-cols-[260px_minmax(0,1fr)] dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60"
          >
            <Link
              href={`/drops/styles/${style.id}/`}
              className="group relative aspect-[2/3] w-full overflow-hidden bg-zinc-900 md:aspect-auto md:min-h-[380px]"
            >
              <Image
                src={style.poster}
                alt={style.posterAlt}
                fill
                unoptimized
                sizes="(max-width: 767px) 100vw, 260px"
                className={`object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] motion-reduce:transition-none ${
                  style.posterPosition ?? "object-center"
                }`}
              />
              <div className="absolute left-3.5 top-3.5">
                <StatusBadge status={style.status} label={style.statusLabel} />
              </div>
            </Link>

            <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#027559] dark:text-[#03bf93]">
                  <span>{style.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{style.batchLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>Window: {style.releaseWindow}</span>
                </div>

                <h2 className="mt-2.5 font-serif text-[clamp(2rem,3.6vw,2.9rem)] font-medium leading-[1.0] tracking-[-0.02em] text-zinc-950 dark:text-white">
                  {style.title}
                </h2>
                <p className="mt-2 font-sans text-[14px] font-medium text-zinc-700 dark:text-neutral-300">
                  {style.logline}
                </p>
                <p className="mt-3 max-w-xl font-sans text-[13.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                  {style.synopsis}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {style.genres.map((genre) => (
                    <span
                      key={genre}
                      className="rounded-full border border-[#DEDCD5] px-3 py-1 font-sans text-[11px] font-medium text-zinc-700 dark:border-white/15 dark:text-neutral-300"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#DEDCD5] pt-5 dark:border-white/10">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500 dark:text-neutral-400">
                  {style.fabricWeight} · {style.featuredProductIds.length} Featured Pieces
                </p>
                <Link
                  href={`/drops/styles/${style.id}/`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full !bg-black px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
                >
                  <span>Open Style Profile</span>
                  <StoreIcon name="arrow-right" size={14} />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-12 flex flex-col justify-between gap-5 rounded-2xl !bg-[#111111] p-6 !text-white sm:flex-row sm:items-center sm:p-8">
        <div className="max-w-xl">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] !text-[#03bf93]">
            Release Notice
          </p>
          <p className="mt-2 font-serif text-[clamp(1.6rem,3vw,2.2rem)] font-medium leading-[1.08] !text-white">
            Exact launch dates drop once quality check clears.
          </p>
          <p className="mt-1.5 font-sans text-[13px] !text-zinc-300">
            Follow updates via Classified. Streets and the Membership preview.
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
  );
}

// ---------------------------------------------------------------------------
// 3. DROP CALENDAR PAGE (/drops/calendar/) — IMDb Release Calendar Ledger
// ---------------------------------------------------------------------------
export function DropCalendarPage() {
  const groups = [
    {
      label: "Now Live · Drop 01",
      subtitle: "Active style profiles currently open in store",
      items: styleProfiles.filter((s) => s.releaseGroup === "Now Live"),
    },
    {
      label: "Upcoming · Wave 02",
      subtitle: "Styles in preview — exact launch dates confirmed after final QC",
      items: styleProfiles.filter((s) => s.releaseGroup === "Upcoming"),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-12 lg:pb-24 lg:pt-14">
      <DropsHeader
        activeTab="calendar"
        eyebrow="Launchpad · Release Calendar"
        title="Release calendar."
        description="Chronological release slate of every Classified. style profile — organized by live status and upcoming batch window instead of individual SKUs."
        statLabel="Styles"
        statValue={String(styleProfiles.length).padStart(2, "0")}
      />

      <div className="mt-10 space-y-12 sm:mt-12">
        {groups.map((group) => (
          <section key={group.label}>
            <div className="border-b border-[#DEDCD5] pb-3.5 dark:border-white/12">
              <h2 className="font-serif text-[clamp(1.75rem,3vw,2.35rem)] font-medium leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
                {group.label}.
              </h2>
              <p className="mt-1.5 font-sans text-[13px] text-zinc-500 dark:text-neutral-400">
                {group.subtitle}
              </p>
            </div>

            <ul className="divide-y divide-[#DEDCD5] dark:divide-white/10">
              {group.items.map((style) => (
                <li key={style.id}>
                  <Link
                    href={`/drops/styles/${style.id}/`}
                    className="group grid grid-cols-[64px_56px_minmax(0,1fr)] items-center gap-4 py-5 transition-colors hover:bg-black/[0.015] sm:grid-cols-[110px_68px_minmax(0,1fr)_auto] sm:gap-6 sm:px-3 dark:hover:bg-white/[0.025]"
                  >
                    {/* Date / Window column */}
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#027559] dark:text-[#03bf93]">
                        {style.releaseWindow}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-zinc-500 dark:text-neutral-500">
                        {style.code}
                      </p>
                    </div>

                    {/* Mini 2:3 movie poster */}
                    <div className="relative aspect-[2/3] w-[56px] overflow-hidden rounded-lg border border-[#DEDCD5] bg-zinc-900 sm:w-[68px] dark:border-white/12">
                      <Image
                        src={style.poster}
                        alt={style.posterAlt}
                        fill
                        unoptimized
                        sizes="68px"
                        className={`object-cover transition-transform duration-300 group-hover:scale-[1.06] motion-reduce:transition-none ${
                          style.posterPosition ?? "object-center"
                        }`}
                      />
                    </div>

                    {/* Style summary */}
                    <div className="min-w-0">
                      <h3 className="font-serif text-[clamp(1.35rem,2.4vw,1.8rem)] font-medium leading-tight tracking-[-0.015em] text-zinc-950 transition-colors group-hover:text-[#027559] dark:text-white dark:group-hover:text-[#03bf93]">
                        {style.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 font-sans text-[12.5px] leading-snug text-zinc-600 dark:text-neutral-400">
                        {style.logline}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-zinc-500 dark:text-neutral-500">
                        <span>{style.genres.join(" · ")}</span>
                        <span aria-hidden="true">/</span>
                        <span>{style.featuredProductIds.length} pieces</span>
                      </div>
                    </div>

                    {/* Desktop action pill */}
                    <div className="hidden sm:flex sm:items-center sm:gap-3">
                      <StatusBadge status={style.status} label={style.statusLabel} />
                      <span
                        aria-hidden="true"
                        className="inline-block text-sm text-[#027559] transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none dark:text-[#03bf93]"
                      >
                        →
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. RELEASE STORIES PAGE (/drops/stories/) — Editorial Style Anthology
// ---------------------------------------------------------------------------
export function ReleaseStoriesPage() {
  const [lead, ...rest] = styleProfiles;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-12 lg:pb-24 lg:pt-14">
      <DropsHeader
        activeTab="stories"
        eyebrow="Launchpad · Style Stories"
        title="Release stories."
        description="The narrative behind every silhouette — fabric weight choices, city backdrops, finishing details, and how each style earns its slot on the slate."
        statLabel="Stories"
        statValue={String(styleProfiles.length).padStart(2, "0")}
      />

      {/* Lead story */}
      {lead ? (
        <Link
          href={`/drops/styles/${lead.id}/#story`}
          className="group mt-10 grid overflow-hidden rounded-2xl border border-[#DEDCD5] bg-black/[0.015] transition-colors duration-200 hover:border-[#027559]/60 lg:mt-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900 lg:aspect-auto lg:min-h-[380px]">
            <Image
              src={lead.storyImage}
              alt={lead.storyImageAlt}
              fill
              unoptimized
              sizes="(max-width: 1023px) 100vw, 60vw"
              className={`object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transition-none ${
                lead.backdropPosition ?? "object-center"
              }`}
            />
          </div>
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge status={lead.status} label={lead.statusLabel} />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#027559] dark:text-[#03bf93]">
                  {lead.code} · Lead Story
                </span>
              </div>
              <h2 className="mt-3 font-serif text-[clamp(2rem,3.6vw,2.9rem)] font-medium leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white">
                {lead.title}
              </h2>
              <p className="mt-3 font-sans text-[14px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                {lead.synopsis}
              </p>
            </div>
            <span className="mt-7 inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#027559] dark:text-[#03bf93]">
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

      {/* Remaining style stories */}
      <div className="mt-6 grid gap-5 sm:mt-8 sm:grid-cols-2 sm:gap-6">
        {rest.map((style) => (
          <Link
            key={style.id}
            href={`/drops/styles/${style.id}/#story`}
            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#DEDCD5] bg-black/[0.015] transition-colors duration-200 hover:border-[#027559]/60 dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900">
              <Image
                src={style.storyImage}
                alt={style.storyImageAlt}
                fill
                unoptimized
                sizes="(max-width: 639px) 100vw, 50vw"
                className="object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] motion-reduce:transition-none"
              />
              <div className="absolute left-3 top-3">
                <StatusBadge status={style.status} label={style.statusLabel} />
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#027559] dark:text-[#03bf93]">
                  {style.code} · {style.genres[0]} · {style.fabricWeight}
                </p>
                <h2 className="mt-2 font-serif text-[clamp(1.6rem,2.6vw,2.1rem)] font-medium leading-[1.05] tracking-[-0.02em] text-zinc-950 dark:text-white">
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
  );
}

// ---------------------------------------------------------------------------
// 5. IMDb-STYLE PROFILE PAGE (/drops/styles/[styleId]/)
// ---------------------------------------------------------------------------
export function StyleProfilePage({ style }: { style: StyleProfile }) {
  const currency = useCurrency();
  const featuredProducts = getStyleProducts(style);
  const relatedStyles = styleProfiles.filter((item) => item.id !== style.id).slice(0, 4);
  const backHref = style.status === "live" ? "/drops/latest/" : "/drops/upcoming/";
  const backLabel = style.status === "live" ? "Latest Styles" : "Upcoming Styles";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-8 sm:pt-12 lg:px-12 lg:pb-24 lg:pt-14">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.15em] text-zinc-500 dark:text-neutral-400"
      >
        <Link href={backHref} className="transition-colors hover:text-[#027559] dark:hover:text-[#03bf93]">
          ← {backLabel}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-zinc-950 dark:text-white">{style.code}</span>
      </nav>

      {/* IMDb-style cinematic hero profile header */}
      <section className="relative mt-6 overflow-hidden rounded-2xl !bg-[#111111] !text-white">
        <Image
          src={style.backdrop}
          alt=""
          fill
          unoptimized
          sizes="100vw"
          className={`object-cover opacity-30 ${style.backdropPosition ?? "object-center"}`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0b0b] via-[#0b0b0b]/80 to-[#0b0b0b]/60"
        />

        <div className="relative z-10 grid gap-6 p-5 sm:p-8 md:grid-cols-[220px_minmax(0,1fr)] md:items-end md:gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:p-10">
          {/* Poster */}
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

          {/* Title metadata */}
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status={style.status} label={style.statusLabel} />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] !text-zinc-300">
                {style.code} · {style.batchLabel}
              </span>
            </div>

            <h1 className="mt-3 font-serif text-[clamp(2.5rem,6vw,4.5rem)] font-medium leading-[0.94] tracking-[-0.03em] !text-white">
              {style.title}
            </h1>
            <p className="mt-2.5 font-sans text-[15px] font-medium !text-zinc-200 sm:text-[16.5px]">
              {style.logline}
            </p>

            {/* Runtime-style specs line */}
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] !text-zinc-300">
              <span>{style.releaseWindow}</span>
              <span aria-hidden="true" className="!text-zinc-600">
                •
              </span>
              <span>{style.fabricWeight}</span>
              <span aria-hidden="true" className="!text-zinc-600">
                •
              </span>
              <span>{style.silhouette}</span>
              <span aria-hidden="true" className="!text-zinc-600">
                •
              </span>
              <span>{style.origin}</span>
            </div>

            {/* Genre chips */}
            <div className="mt-4 flex flex-wrap gap-2">
              {style.genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full border border-white/25 bg-white/[0.06] px-3 py-1 font-sans text-[11px] font-medium !text-white"
                >
                  {genre}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#cast"
                className="inline-flex min-h-11 items-center gap-2 rounded-full !bg-white px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-black transition-colors hover:!bg-zinc-200"
              >
                <span>{style.status === "live" ? "Featured Pieces" : "Preview Pieces"}</span>
                <StoreIcon name="arrow-right" size={14} />
              </a>
              <a
                href="#story"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] !text-white transition-colors hover:border-[#03bf93] hover:!text-[#03bf93]"
              >
                <span>Read Story</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Main two-column IMDb profile body */}
      <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">
        {/* Left column: Story + Key Pieces */}
        <div className="space-y-12">
          {/* Storyline / Chapters */}
          <section id="story" className="scroll-mt-24">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#027559] dark:text-[#03bf93]">
              Storyline &amp; Notes
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.85rem,3.4vw,2.6rem)] font-medium leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white">
              The story behind {style.title}
            </h2>
            <p className="mt-4 max-w-2xl font-sans text-[14.5px] leading-7 text-zinc-700 dark:text-neutral-300">
              {style.synopsis}
            </p>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {style.storyChapters.map((chapter) => (
                <article
                  key={chapter.number}
                  className="rounded-2xl border border-[#DEDCD5] bg-black/[0.015] p-5 dark:border-white/12 dark:bg-[#141414]"
                >
                  <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#027559] dark:text-[#03bf93]">
                    CHAPTER {chapter.number}
                  </p>
                  <h3 className="mt-2 font-serif text-[1.45rem] font-medium leading-tight text-zinc-950 dark:text-white">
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
                  <p className="mt-0.5 font-sans text-[11.5px] text-zinc-500 tabular-nums dark:text-neutral-400">
                    {product.comingSoon
                      ? "Coming Soon"
                      : formatCurrencyPrice(product.price ?? 0, currency)}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* Right sidebar: IMDb Details Fact Sheet */}
        <aside className="h-fit rounded-2xl border border-[#DEDCD5] bg-black/[0.015] p-5 sm:p-6 lg:sticky lg:top-24 dark:border-white/12 dark:bg-[#141414]">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#027559] dark:text-[#03bf93]">
            Style Details
          </p>
          <dl className="mt-4 divide-y divide-[#DEDCD5] text-[13px] dark:divide-white/10">
            {[
              { label: "Entry Code", value: style.code },
              { label: "Status", value: style.statusLabel },
              { label: "Release Window", value: style.releaseWindow },
              { label: "Batch", value: style.batchLabel },
              { label: "Silhouette", value: style.silhouette },
              { label: "Primary Fabric", value: style.fabricWeight },
              { label: "Origin", value: style.origin },
              { label: "Featured Pieces", value: String(featuredProducts.length) },
            ].map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-4 py-3">
                <dt className="font-sans text-zinc-500 dark:text-neutral-400">{row.label}</dt>
                <dd className="text-right font-sans font-medium text-zinc-950 dark:text-white">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <Link
            href="/drops/calendar/"
            className="mt-5 flex h-11 w-full items-center justify-center rounded-full border border-[#DEDCD5] font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-900 transition-colors hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-white dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
          >
            View Release Calendar
          </Link>
        </aside>
      </div>

      {/* More styles strip */}
      <section className="mt-14 border-t border-[#DEDCD5] pt-10 dark:border-white/12">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-[clamp(1.75rem,3vw,2.4rem)] font-medium leading-none tracking-[-0.02em] text-zinc-950 dark:text-white">
            More from Launchpad.
          </h2>
          <Link
            href="/drops/latest/"
            className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#027559] hover:opacity-80 dark:text-[#03bf93]"
          >
            All Styles →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
          {relatedStyles.map((item) => (
            <StylePosterCard key={item.id} style={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
