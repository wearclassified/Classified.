"use client";

import Image from "next/image";
import Link from "next/link";
import { StoreIcon } from "./store-icon";

const UNDERGROUND_TABS = [
  { id: "culture", label: "Culture", href: "/underground/culture/" },
  { id: "artists", label: "Artists", href: "/underground/artists/" },
  { id: "stories", label: "Street Stories", href: "/underground/stories/" },
  { id: "events", label: "Events", href: "/underground/events/" },
  { id: "streets", label: "Streets", href: "/streets/" },
] as const;

type UndergroundTabId = (typeof UNDERGROUND_TABS)[number]["id"];

function UndergroundMasthead({
  activeTab,
  eyebrow,
  title,
  description,
}: {
  activeTab: UndergroundTabId;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="w-full border-b border-[#DEDCD5] dark:border-white/12">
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
            Underground
          </span>
        </div>

        <nav
          aria-label="Underground pages"
          className="scrollbar-hide -mb-3 flex items-center gap-5 overflow-x-auto sm:gap-7"
        >
          {UNDERGROUND_TABS.map((tab) => {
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

      <div className="grid w-full gap-6 px-4 py-7 sm:px-8 sm:py-9 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end lg:gap-12 lg:py-11 xl:px-16">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#027559] dark:text-[#03bf93]">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-[clamp(2.9rem,6.6vw,5.4rem)] font-medium leading-[0.88] tracking-[-0.03em] text-zinc-950 dark:text-white">
            {title}
          </h1>
        </div>
        <div className="lg:border-l lg:border-[#DEDCD5] lg:pl-10 dark:lg:border-white/12">
          <p className="max-w-lg font-sans text-[14px] leading-relaxed text-zinc-600 sm:text-[15px] dark:text-neutral-400">
            {description}
          </p>
        </div>
      </div>
    </header>
  );
}

// ---------------------------------------------------------------------------
// 1. HIP-HOP & STREET CULTURE (/underground/culture/)
// ---------------------------------------------------------------------------
export function UndergroundCulturePage() {
  return (
    <div className="w-full pb-16 lg:pb-24">
      <UndergroundMasthead
        activeTab="culture"
        eyebrow="Underground · The Culture"
        title="From the streets."
        description="More than garments — Classified. grows out of Dhaka street photography, heavy sound, concrete architecture, and independent creative expression."
      />

      <section className="relative w-full overflow-hidden border-b border-white/10 !bg-[#0f0f0f] !text-white">
        <Image
          src="/images/campaign-dhaka.webp"
          alt="Classified Dhaka concrete street culture shoot"
          fill
          unoptimized
          sizes="100vw"
          className="object-cover object-[center_35%] opacity-38"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/95 via-[#0a0a0a]/75 to-[#0a0a0a]/50"
        />
        <div className="relative z-10 w-full px-4 py-14 sm:px-8 sm:py-20 xl:px-16">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] !text-[#03bf93]">
            Dhaka Underground
          </p>
          <h2 className="mt-3 max-w-3xl font-serif text-[clamp(2.2rem,4.6vw,3.9rem)] font-medium leading-[0.98] !text-white">
            Sound, pavement, and heavyweight cotton.
          </h2>
          <p className="mt-4 max-w-xl font-sans text-[14.5px] leading-relaxed !text-zinc-300">
            Hip-hop shaped oversized silhouettes long before fashion houses adopted them. We keep
            that lineage grounded in real Dhaka streets instead of glossy runways.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/streets/"
              className="inline-flex min-h-11 items-center gap-2 rounded-full !bg-white px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-black hover:!bg-zinc-200"
            >
              <span>Open Streets</span>
              <StoreIcon name="arrow-right" size={14} />
            </Link>
            <Link
              href="/membership/"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] !text-white hover:border-[#03bf93] hover:!text-[#03bf93]"
            >
              <span>Join Movement</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="grid w-full gap-6 px-4 pt-12 sm:px-8 md:grid-cols-3 xl:px-16">
        {[
          {
            num: "01",
            title: "Rhythm & Volume",
            text: "Wide legs, dropped shoulders, and standing hoods descended straight from late-night studio sessions and boom-bap silhouettes.",
            image: "/images/category-hoodies-lossless.webp",
          },
          {
            num: "02",
            title: "Concrete Frame",
            text: "Unfiltered flyovers, corner shops, and raw daylight serve as our runway across every campaign release.",
            image: "/images/product-signature-hoodie.webp",
          },
          {
            num: "03",
            title: "Independent Spirit",
            text: "Small runs built outside fast-fashion cycles — made for people who recognize craft without needing logos shouted.",
            image: "/images/hero-campaign.webp",
          },
        ].map((card) => (
          <article
            key={card.num}
            className="overflow-hidden rounded-2xl border border-[#DEDCD5] bg-black/[0.015] dark:border-white/12 dark:bg-[#141414]"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-zinc-900">
              <Image
                src={card.image}
                alt={card.title}
                fill
                unoptimized
                sizes="(max-width: 767px) 100vw, 31vw"
                className="object-cover object-top"
              />
            </div>
            <div className="p-6">
              <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#027559] dark:text-[#03bf93]">
                {card.num}
              </p>
              <h2 className="mt-2 font-serif text-[1.7rem] font-medium leading-tight text-zinc-950 dark:text-white">
                {card.title}.
              </h2>
              <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                {card.text}
              </p>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. ARTIST SPOTLIGHT (/underground/artists/) — Honest Open Call
// ---------------------------------------------------------------------------
export function UndergroundArtistsPage() {
  return (
    <div className="w-full pb-16 lg:pb-24">
      <UndergroundMasthead
        activeTab="artists"
        eyebrow="Underground · Dhaka Voices"
        title="Artist spotlight."
        description="Dedicated space for independent Dhaka musicians, photographers, filmmakers, and visual artists collaborating with Classified."
      />

      <div className="grid w-full gap-8 px-4 pt-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-12 xl:px-16">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#DEDCD5] bg-zinc-900 dark:border-white/12">
          <Image
            src="/images/product-signature-hoodie.webp"
            alt="Classified Dhaka street portrait"
            fill
            unoptimized
            sizes="(max-width: 1023px) 100vw, 48vw"
            className="object-cover object-top"
          />
        </div>

        <div className="max-w-xl">
          <span className="inline-flex items-center rounded-full border border-[#027559]/40 bg-[#027559]/[0.06] px-3 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#027559] dark:border-[#03bf93]/40 dark:bg-[#03bf93]/10 dark:text-[#03bf93]">
            Roster Open · No Features Published Yet
          </span>
          <h2 className="mt-4 font-serif text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white">
            Real features go live when projects ship.
          </h2>
          <p className="mt-3.5 font-sans text-[14.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
            We don&apos;t list placeholder bios. Upcoming profiles will spotlight photographers,
            rappers, directors, and stylists working on Drop 01 and Wave 02 shoots across Dhaka.
          </p>
          <p className="mt-3 font-sans text-[14px] leading-relaxed text-zinc-600 dark:text-neutral-400">
            Shooting film, making beats, or directing visuals in Bangladesh? Send a reel or
            portfolio link through Contact.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/contact/"
              className="inline-flex min-h-11 items-center gap-2 rounded-full !bg-black px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-white hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
            >
              <span>Pitch a Collaboration</span>
              <StoreIcon name="arrow-right" size={14} />
            </Link>
            <Link
              href="/streets/"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#DEDCD5] px-5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-900 hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-white dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
            >
              <span>View Streets</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. STREET STORIES (/underground/stories/)
// ---------------------------------------------------------------------------
export function UndergroundStoriesPage() {
  const entries = [
    {
      index: "01",
      title: "Overpass Daylight",
      text: "Raw afternoon shadows beneath Dhaka concrete became the baseline tone for Drop 01 tees and wide cargos.",
      image: "/images/product-core-oversized-tee.webp",
      href: "/drops/styles/concrete-uniform/#story",
    },
    {
      index: "02",
      title: "Corner-Shop After Dark",
      text: "Neon fridge glow against matte heavyweight cotton — bridging everyday Dhaka neighborhoods with monochrome craft.",
      image: "/images/category-hoodies-lossless.webp",
      href: "/drops/styles/heavy-fleece/#story",
    },
    {
      index: "03",
      title: "Monsoon Commutes",
      text: "Layering matte nylon shells over French terry when sudden rain flips humidity to night chill.",
      image: "/images/hero-campaign.webp",
      href: "/drops/styles/monsoon-shell/#story",
    },
  ];

  return (
    <div className="w-full pb-16 lg:pb-24">
      <UndergroundMasthead
        activeTab="stories"
        eyebrow="Underground · Field Notes"
        title="Street stories."
        description="Frames and notes from the neighborhoods, flyovers, and late nights behind Classified. garments."
      />

      <div className="grid w-full gap-6 px-4 pt-12 sm:px-8 lg:grid-cols-3 xl:px-16">
        {entries.map((entry) => (
          <Link
            key={entry.index}
            href={entry.href}
            className="group flex flex-col overflow-hidden rounded-2xl border border-[#DEDCD5] bg-black/[0.015] transition-colors duration-200 hover:border-[#027559]/60 dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-zinc-900">
              <Image
                src={entry.image}
                alt={entry.title}
                fill
                unoptimized
                sizes="(max-width: 1023px) 100vw, 31vw"
                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.035] motion-reduce:transition-none"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#027559] dark:text-[#03bf93]">
                  NOTE {entry.index}
                </p>
                <h2 className="mt-2 font-serif text-[1.75rem] font-medium leading-tight text-zinc-950 dark:text-white">
                  {entry.title}.
                </h2>
                <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                  {entry.text}
                </p>
              </div>
              <span className="mt-5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#027559] dark:text-[#03bf93]">
                Read Style Story →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. EVENTS & CYPHERS (/underground/events/) — Honest No-Fake-Dates Page
// ---------------------------------------------------------------------------
export function UndergroundEventsPage() {
  return (
    <div className="w-full pb-16 lg:pb-24">
      <UndergroundMasthead
        activeTab="events"
        eyebrow="Underground · Gatherings"
        title="Events & cyphers."
        description="Intimate pop-ups, listening nights, and drop previews across Dhaka — posted only when venue and dates are locked."
      />

      <div className="w-full px-4 pt-12 sm:px-8 xl:px-16">
        <div className="grid overflow-hidden rounded-2xl !bg-[#111111] !text-white lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div className="p-7 sm:p-10 lg:p-12">
            <span className="inline-flex items-center rounded-full border border-[#03bf93]/50 bg-[#03bf93]/10 px-3 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] !text-[#03bf93]">
              Schedule Status · No Confirmed Dates Yet
            </span>
            <h2 className="mt-4 font-serif text-[clamp(2rem,4vw,3.2rem)] font-medium leading-[1.0] !text-white">
              Next session announced via Streets &amp; Membership.
            </h2>
            <p className="mt-3.5 max-w-xl font-sans text-[14px] leading-relaxed !text-zinc-300">
              We never publish speculative dates. Venue details, guest passes, and early-entry drop
              windows are shared once confirmed with our Dhaka production team.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/membership/"
                className="inline-flex min-h-11 items-center gap-2 rounded-full !bg-white px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-black hover:!bg-zinc-200"
              >
                <span>Membership Access</span>
                <StoreIcon name="arrow-right" size={14} />
              </Link>
              <Link
                href="/streets/"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] !text-white hover:border-[#03bf93] hover:!text-[#03bf93]"
              >
                <span>Follow Streets</span>
              </Link>
            </div>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden lg:aspect-auto lg:min-h-[320px]">
            <Image
              src="/images/campaign-dhaka.webp"
              alt="Classified Dhaka community session mood"
              fill
              unoptimized
              sizes="(max-width: 1023px) 100vw, 42vw"
              className="object-cover object-[center_35%]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
