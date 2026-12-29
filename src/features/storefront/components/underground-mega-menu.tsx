"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";

type UndergroundTile = {
  id: string;
  label: string;
  href: string;
  image: string;
  imageAlt: string;
  imagePosition: string;
  previewEyebrow: string;
  previewTitle: string;
  spanFull?: boolean;
};

const DEFAULT_PREVIEW = {
  id: "default-underground",
  eyebrow: "Dhaka Underground",
  title: "The Movement.",
  image: "/images/product-signature-hoodie.webp",
  imageAlt: "Classified Dhaka street culture portrait",
  imagePosition: "object-top",
  href: "/streets/",
};

const UNDERGROUND_TILES: UndergroundTile[] = [
  {
    id: "the-feed",
    label: "The Feed",
    href: "/streets/",
    image: "/images/campaign-dhaka.webp",
    imageAlt: "Classified Dhaka street campaign crowd and concrete backdrop",
    imagePosition: "object-[center_32%]",
    previewEyebrow: "Live Stream · Reels & Drops",
    previewTitle: "The Feed.",
    spanFull: true,
  },
  {
    id: "discover",
    label: "Discover",
    href: "/underground/culture/",
    image: "/images/category-hoodies-lossless.webp",
    imageAlt: "Classified underground hip-hop streetwear culture",
    imagePosition: "object-[center_28%]",
    previewEyebrow: "Culture · Artists · Stories",
    previewTitle: "Discover.",
  },
  {
    id: "events",
    label: "Events",
    href: "/underground/events/",
    image: "/images/hero-campaign.webp",
    imageAlt: "Classified underground events and cyphers concrete frame",
    imagePosition: "object-[70%_25%]",
    previewEyebrow: "Sessions · Pop-Ups",
    previewTitle: "Events.",
  },
];

type UndergroundMegaMenuProps = {
  onClose: (restoreFocus?: boolean) => void;
};

/**
 * Editorial UNDERGROUND mega menu matching the 3-column bento mockup:
 * serif headline column, monochrome top-wide + bottom-split photo tiles,
 * and tall right dynamic preview card.
 */
export function UndergroundMegaMenu({ onClose }: UndergroundMegaMenuProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  const activeTile = hoveredId
    ? (UNDERGROUND_TILES.find((tile) => tile.id === hoveredId) ?? null)
    : null;

  const preview = activeTile
    ? {
        id: activeTile.id,
        eyebrow: activeTile.previewEyebrow,
        title: activeTile.previewTitle,
        image: activeTile.image,
        imageAlt: activeTile.imageAlt,
        imagePosition: activeTile.imagePosition,
        href: activeTile.href,
      }
    : DEFAULT_PREVIEW;

  const handleKeyDown = (event: KeyboardEvent<HTMLAnchorElement>, index: number) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      const nextIndex = (index + 1) % UNDERGROUND_TILES.length;
      setHoveredId(UNDERGROUND_TILES[nextIndex].id);
      linkRefs.current[nextIndex]?.focus();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      const prevIndex = (index + UNDERGROUND_TILES.length - 1) % UNDERGROUND_TILES.length;
      setHoveredId(UNDERGROUND_TILES[prevIndex].id);
      linkRefs.current[prevIndex]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose(true);
    }
  };

  return (
    <div className="mega-content-enter grid h-[468px] w-full grid-cols-[22%_49%_29%] grid-rows-[minmax(0,1fr)] overflow-hidden p-6 xl:h-[520px] xl:p-8">
      {/* Left Column — Editorial Serif Heading */}
      <div
        onPointerEnter={() => setHoveredId(null)}
        className="flex h-full min-h-0 min-w-0 flex-col justify-center border-r !border-[#222222] pr-5 dark:!border-zinc-200 xl:pr-8"
      >
        <h2 className="font-serif text-[1.95rem] font-semibold leading-[0.98] tracking-[-0.02em] !text-white dark:!text-[#0a0a0a] xl:text-[2.3rem]">
          Underground.
        </h2>
        <p className="mt-3 max-w-[190px] text-[11.5px] italic leading-[1.45] !text-[#a1a1aa] dark:!text-zinc-600 xl:text-[12.5px]">
          From the Streets. For the Culture.
        </p>
        <Link
          href="/streets/"
          onClick={() => onClose(false)}
          className="group/all mt-7 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] !text-[#03bf93] transition-opacity duration-200 hover:opacity-85 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#03bf93] dark:!text-[#027559] dark:focus-visible:ring-[#027559] xl:text-[10.5px]"
        >
          <span>Enter the Streets</span>
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-200 ease-out group-hover/all:translate-x-0.5 motion-reduce:transition-none"
          >
            →
          </span>
        </Link>
      </div>

      {/* Middle Column — Monochrome Bento Grid (Top Wide + Bottom 2 Split) */}
      <div
        className="grid h-full min-h-0 min-w-0 grid-cols-2 grid-rows-2 gap-3 px-5 xl:gap-3.5 xl:px-7"
        onPointerLeave={() => setHoveredId(null)}
      >
        {UNDERGROUND_TILES.map((tile, index) => {
          const isActive = hoveredId === tile.id;
          return (
            <Link
              key={tile.id}
              ref={(el) => {
                linkRefs.current[index] = el;
              }}
              href={tile.href}
              onClick={() => onClose(false)}
              onPointerEnter={() => setHoveredId(tile.id)}
              onFocus={() => setHoveredId(tile.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`group/tile relative block h-full min-h-0 w-full overflow-hidden rounded-xl !bg-[#111111] transition-[box-shadow,border-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#03bf93] dark:focus-visible:ring-[#027559] ${
                tile.spanFull ? "col-span-2" : ""
              } ${
                isActive
                  ? "ring-1 ring-[#03bf93] dark:ring-[#027559]"
                  : "ring-1 ring-white/10 dark:ring-black/10"
              }`}
            >
              <img
                src={tile.image}
                alt={tile.imageAlt}
                loading="eager"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover grayscale contrast-[1.08] transition-[transform,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  tile.imagePosition
                } ${
                  isActive
                    ? "scale-[1.045] brightness-[0.95] grayscale-[0.25]"
                    : "brightness-[0.78] group-hover/tile:scale-[1.045] group-hover/tile:brightness-[0.95] group-hover/tile:grayscale-[0.25]"
                }`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/20 to-transparent"
              />
              <span className="absolute inset-x-4 bottom-3.5 flex items-baseline justify-between gap-2">
                <span
                  className={`font-serif text-[1.45rem] font-medium leading-none tracking-[-0.015em] transition-colors duration-200 xl:text-[1.7rem] ${
                    isActive ? "!text-[#03bf93]" : "!text-white group-hover/tile:!text-[#03bf93]"
                  }`}
                >
                  {tile.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`inline-block shrink-0 text-sm leading-none !text-[#03bf93] transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
                    isActive
                      ? "translate-x-0 opacity-100"
                      : "-translate-x-1.5 opacity-0 group-hover/tile:translate-x-0 group-hover/tile:opacity-100"
                  }`}
                >
                  →
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      {/* Right Column — Full-Height Editorial Preview Card */}
      <div className="h-full min-h-0 min-w-0 pl-1.5 xl:pl-2">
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
            className={`mega-img-enter absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover/preview:scale-[1.025] motion-reduce:transition-none ${preview.imagePosition}`}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-[#052319]/25 to-[#052319]/20"
          />
          <span className="absolute inset-x-4 bottom-4 flex flex-col gap-1">
            {activeTile ? (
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
