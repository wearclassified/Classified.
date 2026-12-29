"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { StoreIcon } from "./store-icon";

const ORIGIN_TABS = [
  { id: "story", label: "Our Story", href: "/about/" },
  { id: "manifesto", label: "Manifesto", href: "/origin/manifesto/" },
  { id: "craftsmanship", label: "Craftsmanship", href: "/origin/craftsmanship/" },
  { id: "care", label: "Garment Care", href: "/origin/garment-care/" },
  { id: "track", label: "Track Order", href: "/track-order/" },
] as const;

type OriginTabId = (typeof ORIGIN_TABS)[number]["id"];

function OriginMasthead({
  activeTab,
  eyebrow,
  title,
  description,
  statValue,
  statLabel,
}: {
  activeTab: OriginTabId;
  eyebrow: string;
  title: string;
  description: string;
  statValue: string;
  statLabel: string;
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
            Origin
          </span>
        </div>

        <nav
          aria-label="Origin pages"
          className="scrollbar-hide -mb-3 flex items-center gap-5 overflow-x-auto sm:gap-7"
        >
          {ORIGIN_TABS.map((tab) => {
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

        <div className="flex flex-col justify-between gap-5 lg:border-l lg:border-[#DEDCD5] lg:pl-10 dark:lg:border-white/12">
          <p className="max-w-lg font-sans text-[14px] leading-relaxed text-zinc-600 sm:text-[15px] dark:text-neutral-400">
            {description}
          </p>
          <dl className="flex flex-wrap items-baseline gap-x-7 gap-y-2 border-t border-[#DEDCD5]/80 pt-4 dark:border-white/10">
            <div className="flex items-baseline gap-2">
              <dd className="font-serif text-[1.6rem] font-semibold leading-none text-zinc-950 tabular-nums dark:text-white">
                {statValue}
              </dd>
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-zinc-500 dark:text-neutral-400">
                {statLabel}
              </dt>
            </div>
            <div className="flex items-baseline gap-2">
              <dt className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#027559] dark:text-[#03bf93]">
                Origin
              </dt>
              <dd className="font-sans text-[13px] font-medium text-zinc-950 dark:text-white">
                Dhaka, Bangladesh
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </header>
  );
}

// ---------------------------------------------------------------------------
// 1. MANIFESTO PAGE (/origin/manifesto/)
// ---------------------------------------------------------------------------
const MANIFESTO_TENETS = [
  {
    number: "01",
    heading: "Weight before ornament",
    body: "A silhouette should hold its presence in a blank room before a single graphic speaks. We start every pattern with dense 280–500 GSM cloth.",
  },
  {
    number: "02",
    heading: "Built in Dhaka, worn anywhere",
    body: "Dhaka is not a footnote on the care label — it is the concrete, climate, and textile mastery that shaped every block we cut.",
  },
  {
    number: "03",
    heading: "Small batches over seasonal clutter",
    body: "We release focused drops instead of chasing endless micro-trends. Every piece exists to be worn heavily and kept in rotation.",
  },
  {
    number: "04",
    heading: "Not for everyone",
    body: "Restraint is deliberate. We choose deep matte blacks, disciplined proportions, and quiet woven marks over loud logo hype.",
  },
];

export function ManifestoPage() {
  return (
    <div className="w-full pb-16 lg:pb-24">
      <OriginMasthead
        activeTab="manifesto"
        eyebrow="Origin · Philosophy"
        title="Manifesto."
        description="It's not just clothing — it's a mindset. The four principles behind every cut, wash, and label at Classified."
        statValue="04"
        statLabel="Tenets"
      />

      {/* Full-bleed dark manifesto banner */}
      <section className="relative w-full overflow-hidden border-b border-white/10 !bg-[#0f0f0f] !text-white">
        <Image
          src="/images/hero-campaign.webp"
          alt="Classified concrete wall manifesto campaign"
          fill
          unoptimized
          sizes="100vw"
          className="object-cover object-[70%_25%] opacity-35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/95 via-[#0a0a0a]/78 to-[#0a0a0a]/55"
        />
        <div className="relative z-10 w-full px-4 py-14 sm:px-8 sm:py-20 xl:px-16">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] !text-[#03bf93]">
            Statement 01
          </p>
          <blockquote className="mt-4 max-w-4xl font-serif text-[clamp(2rem,5vw,4rem)] font-medium italic leading-[1.08] tracking-[-0.02em] !text-white">
            &ldquo;Defined by identity, never by algorithmic trends. Built heavy enough to outlast
            the season it dropped in.&rdquo;
          </blockquote>
          <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] !text-zinc-300">
            Classified. Studio · Est. 2024 · Dhaka
          </p>
        </div>
      </section>

      {/* Tenets grid */}
      <section className="w-full px-4 pt-12 sm:px-8 lg:pt-16 xl:px-16">
        <div className="grid gap-5 md:grid-cols-2 lg:gap-6">
          {MANIFESTO_TENETS.map((tenet) => (
            <article
              key={tenet.number}
              className="rounded-2xl border border-[#DEDCD5] bg-black/[0.015] p-6 transition-colors duration-200 hover:border-[#027559]/60 sm:p-8 dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60"
            >
              <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#027559] dark:text-[#03bf93]">
                {tenet.number}
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.7rem,2.8vw,2.25rem)] font-medium leading-[1.05] tracking-[-0.02em] text-zinc-950 dark:text-white">
                {tenet.heading}.
              </h2>
              <p className="mt-3 max-w-xl font-sans text-[14px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                {tenet.body}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#DEDCD5] pt-8 dark:border-white/12">
          <p className="font-serif text-[1.5rem] text-zinc-950 dark:text-white">
            See how the philosophy translates into fabric.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/origin/craftsmanship/"
              className="inline-flex min-h-11 items-center gap-2 rounded-full !bg-black px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
            >
              <span>Craftsmanship</span>
              <StoreIcon name="arrow-right" size={14} />
            </Link>
            <Link
              href="/shop/"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#DEDCD5] px-5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-900 transition-colors hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-white dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
            >
              <span>Explore Store</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2. CRAFTSMANSHIP PAGE (/origin/craftsmanship/)
// ---------------------------------------------------------------------------
const CRAFT_DETAILS = [
  {
    code: "01",
    title: "Dense Compact Cotton",
    metric: "280–500 GSM",
    body: "High-density jersey and loopback French terry milled for crisp fall, minimal twist, and long-term opacity across light and dark shades.",
    image: "/images/pdp-material-fabric.webp",
    alt: "Macro close-up of Classified heavyweight cotton fabric weave",
  },
  {
    code: "02",
    title: "Reinforced Collar & Ribbing",
    metric: "1.25\" High-Recovery",
    body: "Thick neckline ribbing and shoulder-to-shoulder taping resist sagging so boxy silhouettes stay framed after repeated washes.",
    image: "/images/pdp-craft-collar.webp",
    alt: "Close-up of Classified woven collar label and neckline seam",
  },
  {
    code: "03",
    title: "Twin-Needle Hem Architecture",
    metric: "Double-Stitched",
    body: "Clean interior seam allowances and balanced twin-needle hem weights let oversized sleeves and bodies drop sharply without curling.",
    image: "/images/pdp-craft-hem.webp",
    alt: "Close-up of Classified double-stitched garment hem",
  },
  {
    code: "04",
    title: "Damask Woven Identity",
    metric: "10 × 30 mm Mark",
    body: "Subtle tonal side badges and custom hang tags replace loud screen-printed chests with durable woven craft.",
    image: "/images/side-badge.webp",
    alt: "Classified damask woven side badge specification",
  },
];

export function CraftsmanshipPage() {
  return (
    <div className="w-full pb-16 lg:pb-24">
      <OriginMasthead
        activeTab="craftsmanship"
        eyebrow="Origin · Construction"
        title="Craftsmanship."
        description="Every stitch weight, collar gauge, fabric density, and woven badge is specified in Dhaka before a single run goes into cutting."
        statValue="280–500"
        statLabel="GSM Range"
      />

      <section className="w-full px-4 pt-12 sm:px-8 xl:px-16">
        <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
          {CRAFT_DETAILS.map((item) => (
            <article
              key={item.code}
              className="group overflow-hidden rounded-2xl border border-[#DEDCD5] bg-black/[0.015] transition-colors duration-200 hover:border-[#027559]/60 dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  unoptimized
                  sizes="(max-width: 767px) 100vw, 48vw"
                  className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] motion-reduce:transition-none"
                />
              </div>
              <div className="p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#027559] dark:text-[#03bf93]">
                    SPEC {item.code}
                  </span>
                  <span className="rounded-full border border-[#DEDCD5] px-3 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-zinc-700 dark:border-white/15 dark:text-neutral-300">
                    {item.metric}
                  </span>
                </div>
                <h2 className="mt-3 font-serif text-[clamp(1.7rem,2.8vw,2.2rem)] font-medium leading-[1.05] tracking-[-0.02em] text-zinc-950 dark:text-white">
                  {item.title}.
                </h2>
                <p className="mt-2.5 font-sans text-[14px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                  {item.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Packaging & presentation band */}
      <section className="mt-16 w-full border-y border-white/10 !bg-[#111111] px-4 py-12 !text-white sm:px-8 xl:px-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
          <div className="max-w-xl">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] !text-[#03bf93]">
              Unboxing Ritual
            </p>
            <h2 className="mt-2 font-serif text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.02] !text-white">
              Packed in rigid matte armor.
            </h2>
            <p className="mt-3 font-sans text-[14px] leading-relaxed !text-zinc-300">
              Every garment leaves the studio folded inside protective matte pouches, woven hang
              tags, and rigid Classified. outer transport cartons.
            </p>
            <Link
              href="/origin/garment-care/"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full !bg-white px-5 font-sans text-[11px] font-bold uppercase tracking-[0.16em] !text-black transition-colors hover:!bg-zinc-200"
            >
              <span>Garment Care Guide</span>
              <StoreIcon name="arrow-right" size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/12 bg-zinc-900">
              <Image
                src="/images/packaging-tags.webp"
                alt="Classified woven garment collar and hang tags"
                fill
                unoptimized
                sizes="(max-width: 1023px) 45vw, 24vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/12 bg-zinc-900">
              <Image
                src="/images/packaging-box.webp"
                alt="Classified rigid black transport box"
                fill
                unoptimized
                sizes="(max-width: 1023px) 45vw, 24vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. GARMENT CARE PAGE (/origin/garment-care/)
// ---------------------------------------------------------------------------
const CARE_STEPS = [
  {
    step: "01",
    title: "Wash cold, inside out",
    detail: "Max 30°C gentle cycle. Turn garments inside out to protect deep matte dye and surface prints from friction.",
  },
  {
    step: "02",
    title: "Skip bleach & harsh softeners",
    detail: "Use mild liquid detergent only. Softeners coat dense cotton fibers and reduce crisp drape over time.",
  },
  {
    step: "03",
    title: "Air dry flat or in shade",
    detail: "Avoid high-heat tumble drying. Lay heavyweight hoodies flat or hang in shade to prevent shoulder stretching.",
  },
  {
    step: "04",
    title: "Steam or iron low",
    detail: "Use low heat on the reverse side and avoid direct iron contact on woven badges, prints, or acid-wash panels.",
  },
];

export function GarmentCarePage() {
  return (
    <div className="w-full pb-16 lg:pb-24">
      <OriginMasthead
        activeTab="care"
        eyebrow="Origin · Longevity"
        title="Garment care."
        description="Straightforward washing, drying, and storage rules designed to preserve heavyweight GSM structure and deep black tones."
        statValue="30°C"
        statLabel="Max Wash Temp"
      />

      <div className="grid w-full gap-10 px-4 pt-12 sm:px-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-12 xl:px-16">
        <div className="relative mx-auto aspect-[2/3] w-full max-w-[340px] overflow-hidden rounded-2xl border border-[#DEDCD5] bg-zinc-100 lg:mx-0 lg:max-w-none dark:border-white/12 dark:bg-[#141414]">
          <Image
            src="/images/care-label.webp"
            alt="Classified garment care label — proudly made in Bangladesh, 100% cotton"
            fill
            unoptimized
            sizes="(max-width: 1023px) 340px, 34vw"
            className="object-contain p-4"
          />
        </div>

        <div className="flex flex-col justify-between gap-8">
          <div className="grid gap-4 sm:grid-cols-2">
            {CARE_STEPS.map((item) => (
              <article
                key={item.step}
                className="rounded-2xl border border-[#DEDCD5] bg-black/[0.015] p-6 transition-colors duration-200 hover:border-[#027559]/60 dark:border-white/12 dark:bg-[#141414] dark:hover:border-[#03bf93]/60"
              >
                <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#027559] dark:text-[#03bf93]">
                  STEP {item.step}
                </p>
                <h2 className="mt-2 font-serif text-[1.6rem] font-medium leading-tight text-zinc-950 dark:text-white">
                  {item.title}.
                </h2>
                <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                  {item.detail}
                </p>
              </article>
            ))}
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-2xl !bg-[#111111] p-6 !text-white sm:flex-row sm:items-center sm:p-7">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] !text-[#03bf93]">
                Need Specific Care Help?
              </p>
              <p className="mt-1 font-serif text-[1.5rem] leading-tight !text-white">
                Questions about shrinkage, dye transfer, or washes?
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/faq/"
                className="inline-flex min-h-10 items-center rounded-full !bg-white px-4 font-sans text-[11px] font-bold uppercase tracking-[0.14em] !text-black hover:!bg-zinc-200"
              >
                Read FAQs
              </Link>
              <Link
                href="/contact/"
                className="inline-flex min-h-10 items-center rounded-full border border-white/25 px-4 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] !text-white hover:border-[#03bf93] hover:!text-[#03bf93]"
              >
                Contact
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. TRACK ORDER PAGE (/track-order/) — Honest Preview Lookup
// ---------------------------------------------------------------------------
export function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [contact, setContact] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = orderId.trim();
    if (!cleaned) {
      setNotice("Enter your order reference to check dispatch status.");
      return;
    }
    setNotice(
      `Live courier tracking isn't connected in this preview site yet. For order "${cleaned}", reach out via Contact & Support with your phone number or email.`,
    );
  };

  return (
    <div className="w-full pb-16 lg:pb-24">
      <OriginMasthead
        activeTab="track"
        eyebrow="Origin · Client Care"
        title="Track order."
        description="Look up dispatch status across Dhaka metro and nationwide express shipments — or jump directly to shipping and exchange policies."
        statValue="7-Day"
        statLabel="Exchange Window"
      />

      <div className="grid w-full gap-10 px-4 pt-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12 xl:px-16">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#DEDCD5] bg-black/[0.015] p-6 sm:p-8 dark:border-white/12 dark:bg-[#141414]"
        >
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#027559] dark:text-[#03bf93]">
            Order Lookup · Preview
          </p>
          <h2 className="mt-2 font-serif text-[2rem] font-medium leading-tight text-zinc-950 dark:text-white">
            Check dispatch status.
          </h2>
          <p className="mt-2 font-sans text-[13.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
            Online order lookup will connect directly to our fulfillment feed once live checkout is
            enabled.
          </p>

          <div className="mt-6 space-y-4">
            <label className="block">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-neutral-300">
                Order ID
              </span>
              <input
                type="text"
                value={orderId}
                onChange={(event) => setOrderId(event.target.value)}
                placeholder="e.g. CLF-1042"
                className="mt-1.5 h-12 w-full rounded-xl border border-[#DEDCD5] bg-white px-4 font-sans text-[14px] text-zinc-950 placeholder:text-zinc-400 focus:border-[#027559] focus:outline-none dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white dark:focus:border-[#03bf93]"
              />
            </label>

            <label className="block">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-neutral-300">
                Phone or Email
              </span>
              <input
                type="text"
                value={contact}
                onChange={(event) => setContact(event.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 h-12 w-full rounded-xl border border-[#DEDCD5] bg-white px-4 font-sans text-[14px] text-zinc-950 placeholder:text-zinc-400 focus:border-[#027559] focus:outline-none dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white dark:focus:border-[#03bf93]"
              />
            </label>
          </div>

          <button
            type="submit"
            className="mt-6 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl !bg-black px-5 font-sans text-[12px] font-bold uppercase tracking-[0.16em] !text-white transition-colors hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
          >
            <span>Check Status</span>
            <StoreIcon name="arrow-right" size={14} />
          </button>

          {notice ? (
            <p
              role="status"
              aria-live="polite"
              className="mt-4 rounded-xl border border-[#027559]/35 bg-[#027559]/[0.06] px-4 py-3 font-sans text-[13px] leading-relaxed text-zinc-800 dark:border-[#03bf93]/35 dark:bg-[#03bf93]/10 dark:text-neutral-200"
            >
              {notice}
            </p>
          ) : null}
        </form>

        <div className="flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#027559] dark:text-[#03bf93]">
              Dispatch Stages
            </p>
            {[
              { step: "01", title: "Confirmed & packed", text: "Garment passes final check, folded in matte protective pouch and rigid carton." },
              { step: "02", title: "Dispatched via express courier", text: "Free delivery on orders above ৳5,000 inside Bangladesh." },
              { step: "03", title: "Doorstep swap support", text: "7-day hassle-free exchange window if you need another size." },
            ].map((stage) => (
              <div
                key={stage.step}
                className="flex gap-4 rounded-2xl border border-[#DEDCD5] bg-black/[0.015] p-5 dark:border-white/12 dark:bg-[#141414]"
              >
                <span className="font-mono text-[11px] font-bold text-[#027559] dark:text-[#03bf93]">
                  {stage.step}
                </span>
                <div>
                  <h3 className="font-serif text-[1.35rem] font-medium leading-tight text-zinc-950 dark:text-white">
                    {stage.title}.
                  </h3>
                  <p className="mt-1 font-sans text-[13px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                    {stage.text}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/shipping-returns/"
              className="inline-flex min-h-11 items-center rounded-full border border-[#DEDCD5] px-5 font-sans text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-900 transition-colors hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-white dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
            >
              Shipping &amp; Returns
            </Link>
            <Link
              href="/contact/"
              className="inline-flex min-h-11 items-center rounded-full border border-[#DEDCD5] px-5 font-sans text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-900 transition-colors hover:border-[#027559] hover:text-[#027559] dark:border-white/15 dark:text-white dark:hover:border-[#03bf93] dark:hover:text-[#03bf93]"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
