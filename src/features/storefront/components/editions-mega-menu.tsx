"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";

type EditionStripItem = {
  id: string;
  labelLines: [string, string];
  href: string;
  image: string;
  imageAlt: string;
  imagePosition: string;
  previewEyebrow: string;
  previewTitle: string;
};

const DEFAULT_PREVIEW = {
  id: "default-editions",
  eyebrow: "Curated Archive · Editions",
  title: "Seasonal Studies.",
  image: "/images/subcategory-hoodie-drop-shoulder.webp",
  imageAlt: "Classified full-length dark emerald studio edition portrait",
  imagePosition: "object-top",
  href: "/editions/seasonal/",
};

const EDITION_ITEMS: EditionStripItem[] = [
  {
    id: "seasonal-editions",
    labelLines: ["Seasonal", "Editions"],
    href: "/editions/seasonal/",
    image: "/images/subcategory-hoodie-zip-up.webp",
    imageAlt: "Classified heavyweight zip-up hoodie seasonal edition portrait",
    imagePosition: "object-top",
    previewEyebrow: "Autumn / Winter · 460+ GSM",
    previewTitle: "Seasonal Editions.",
  },
  {
    id: "core-essentials",
    labelLines: ["Core", "Essentials"],
    href: "/editions/core/",
    image: "/images/subcategory-nsfw-graphic.webp",
    imageAlt: "Classified oversized cream graphic tee core essential portrait",
    imagePosition: "object-top",
    previewEyebrow: "All-Season Uniform",
    previewTitle: "Core Essentials.",
  },
  {
    id: "limited-editions",
    labelLines: ["Limited", "Editions"],
    href: "/editions/limited/",
    image: "/images/subcategory-acid-wash.webp",
    imageAlt: "Classified faded charcoal acid wash oversized tee limited edition portrait",
    imagePosition: "object-top",
    previewEyebrow: "Small Batch · Acid Wash",
    previewTitle: "Limited Editions.",
  },
];

type EditionsMegaMenuProps = {
  onClose: (restoreFocus?: boolean) => void;
};

/**
 * Editorial EDITIONS mega menu matching ShopMegaMenu & LaunchpadMegaMenu dimensions:
 * left headline column, three tall vertical portrait cards, and right full-height
 * dynamic preview card that responds to hover and keyboard focus.
 */
export function EditionsMegaMenu({ onClose }: EditionsMegaMenuProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  const activeItem = hoveredId
    ? (EDITION_ITEMS.find((item) => item.id === hoveredId) ?? null)
    : null;

  const preview = activeItem
    ? {
        id: activeItem.id,
        eyebrow: activeItem.previewEyebrow,
        title: activeItem.previewTitle,
        image: activeItem.image,
        imageAlt: activeItem.imageAlt,
        imagePosition: activeItem.imagePosition,
        href: activeItem.href,
      }
    : DEFAULT_PREVIEW;

  const handleKeyDown = (event: KeyboardEvent<HTMLAnchorElement>, index: number) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const nextIndex = (index + 1) % EDITION_ITEMS.length;
      setHoveredId(EDITION_ITEMS[nextIndex].id);
      linkRefs.current[nextIndex]?.focus();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      const prevIndex = (index + EDITION_ITEMS.length - 1) % EDITION_ITEMS.length;
      setHoveredId(EDITION_ITEMS[prevIndex].id);
      linkRefs.current[prevIndex]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose(true);
    }
  };

  return (
    <div className="mega-content-enter grid h-[468px] w-full grid-cols-[22%_49%_29%] grid-rows-[minmax(0,1fr)] overflow-hidden p-6 xl:h-[520px] xl:p-8">
      {/* Left Column — Editorial Heading */}
      <div
        onPointerEnter={() => setHoveredId(null)}
        className="flex h-full min-h-0 min-w-0 flex-col border-r !border-[#222222] pr-5 dark:!border-zinc-200 xl:pr-8"
      >
        <div className="pt-4 xl:pt-5">
          <h2 className="whitespace-nowrap text-[1.18rem] font-bold tracking-[-0.025em] !text-white dark:!text-[#0a0a0a] xl:text-[1.48rem]">
            Beyond Seasons.
          </h2>
          <p className="mt-2.5 max-w-[180px] text-[11.5px] italic leading-[1.45] !text-[#a1a1aa] dark:!text-zinc-600 xl:text-[12.5px]">
            Defined by identity. Not by trends.
          </p>
          <Link
            href="/editions/seasonal/"
            onClick={() => onClose(false)}
            className="group/all mt-6 inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] !text-[#03bf93] transition-opacity duration-200 hover:opacity-85 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#03bf93] dark:!text-[#027559] dark:focus-visible:ring-[#027559] xl:text-[11px]"
          >
            <span>Discover Editions</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 ease-out group-hover/all:translate-x-0.5 motion-reduce:transition-none"
            >
              →
            </span>
          </Link>
        </div>
      </div>

      {/* Middle Column — Three Tall Vertical Portrait Edition Strips */}
      <div
        className="grid h-full min-h-0 min-w-0 grid-cols-3 gap-2.5 pl-5 pr-3 xl:gap-3 xl:pl-7 xl:pr-4"
        onPointerLeave={() => setHoveredId(null)}
      >
        {EDITION_ITEMS.map((item, index) => {
          const isActive = hoveredId === item.id;
          return (
            <Link
              key={item.id}
              ref={(el) => {
                linkRefs.current[index] = el;
              }}
              href={item.href}
              onClick={() => onClose(false)}
              onPointerEnter={() => setHoveredId(item.id)}
              onFocus={() => setHoveredId(item.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`group/strip relative block h-full min-h-0 w-full overflow-hidden rounded-xl !bg-[#0a1e18] transition-[box-shadow,border-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#03bf93] dark:focus-visible:ring-[#027559] ${
                isActive
                  ? "ring-1 ring-[#03bf93] dark:ring-[#027559]"
                  : "ring-1 ring-white/10 dark:ring-black/10"
              }`}
            >
              <img
                src={item.image}
                alt={item.imageAlt}
                loading="eager"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/strip:scale-[1.045] motion-reduce:transition-none ${item.imagePosition}`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
              />
              <span className="absolute inset-x-3 bottom-4 text-center">
                <span
                  className={`block text-[13px] font-semibold leading-[1.18] tracking-[-0.015em] transition-colors duration-200 xl:text-[14.5px] ${
                    isActive
                      ? "!text-[#03bf93]"
                      : "!text-white group-hover/strip:!text-[#03bf93]"
                  }`}
                >
                  {item.labelLines[0]}
                  <br />
                  {item.labelLines[1]}
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      {/* Right Column — Full-Height Editorial Preview Card */}
      <div className="h-full min-h-0 min-w-0 pl-1.5 xl:pl-2.5">
        <Link
          href={preview.href}
          onClick={() => onClose(false)}
          className="group/preview relative block h-full w-full overflow-hidden rounded-xl !bg-[#0a1e18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#03bf93]"
        >
          <img
            key={preview.id}
            src={preview.image}
            alt={preview.imageAlt}
            loading="eager"
            decoding="async"
            className={`mega-img-enter absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover/preview:scale-[1.02] motion-reduce:transition-none ${preview.imagePosition}`}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/82 via-black/30 to-transparent"
          />
          <span className="absolute inset-x-4 bottom-4 flex flex-col gap-1">
            {activeItem ? (
              <span
                key={preview.eyebrow}
                className="mega-img-enter font-mono text-[9px] font-semibold uppercase tracking-[0.18em] !text-[#03bf93]"
              >
                {preview.eyebrow}
              </span>
            ) : null}
            <span className="flex items-center gap-2">
              <span
                key={preview.title}
                className="mega-img-enter truncate text-[13.5px] font-semibold tracking-[-0.015em] !text-white xl:text-[15px]"
              >
                {preview.title}
              </span>
              <span
                aria-hidden="true"
                className="inline-block shrink-0 text-[13px] leading-none !text-[#03bf93] transition-transform duration-200 ease-out group-hover/preview:translate-x-0.5 motion-reduce:transition-none"
              >
                →
              </span>
            </span>
          </span>
        </Link>
      </div>
    </div>
  );
}
