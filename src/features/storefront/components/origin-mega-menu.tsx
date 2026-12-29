"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";

type OriginLinkItem = {
  id: string;
  label: string;
  href: string;
  previewImage: string;
  previewAlt: string;
  previewEyebrow: string;
  previewTitle: string;
  imagePosition?: string;
};

const DEFAULT_PREVIEW = {
  id: "default-origin",
  eyebrow: "The House · Dhaka",
  title: "Not For Everyone.",
  image: "/images/packaging-tags.webp",
  imageAlt: "Classified heavyweight black collar with woven Classified. hang tags",
  imagePosition: "object-center",
  href: "/about/",
};

const BRAND_LINKS: OriginLinkItem[] = [
  {
    id: "our-story",
    label: "Our Story",
    href: "/about/",
    previewImage: "/images/campaign-dhaka.webp",
    previewAlt: "Classified Dhaka street campaign portrait",
    previewEyebrow: "Est. 2024 · Dhaka",
    previewTitle: "Built In Dhaka.",
    imagePosition: "object-[center_32%]",
  },
  {
    id: "manifesto",
    label: "Manifesto",
    href: "/origin/manifesto/",
    previewImage: "/images/hero-campaign.webp",
    previewAlt: "Classified brand manifesto concrete campaign",
    previewEyebrow: "Philosophy",
    previewTitle: "It's A Mindset.",
    imagePosition: "object-[70%_25%]",
  },
  {
    id: "craftsmanship",
    label: "Craftsmanship",
    href: "/origin/craftsmanship/",
    previewImage: "/images/pdp-craft-collar.webp",
    previewAlt: "Macro detail of Classified woven collar label and stitching",
    previewEyebrow: "Construction",
    previewTitle: "Crafted To Last.",
    imagePosition: "object-center",
  },
];

const CARE_LINKS: OriginLinkItem[] = [
  {
    id: "track-order",
    label: "Track Your Order",
    href: "/track-order/",
    previewImage: "/images/packaging-box.webp",
    previewAlt: "Classified rigid black presentation box",
    previewEyebrow: "Dispatch",
    previewTitle: "Dispatched With Care.",
    imagePosition: "object-center",
  },
  {
    id: "shipping-delivery",
    label: "Shipping & Delivery",
    href: "/shipping-returns/",
    previewImage: "/images/packaging-pouch.webp",
    previewAlt: "Classified protective matte black pouch",
    previewEyebrow: "Logistics",
    previewTitle: "Nationwide Delivery.",
    imagePosition: "object-center",
  },
  {
    id: "returns-exchanges",
    label: "Returns & Exchanges",
    href: "/shipping-returns/#return-policy",
    previewImage: "/images/packaging-tags.webp",
    previewAlt: "Classified garment tags and exchange policy",
    previewEyebrow: "7-Day Policy",
    previewTitle: "Drop Policy.",
    imagePosition: "object-center",
  },
  {
    id: "garment-care",
    label: "Garment Care",
    href: "/origin/garment-care/",
    previewImage: "/images/tissue-paper.webp",
    previewAlt: "Classified tissue wrap and garment care",
    previewEyebrow: "Longevity",
    previewTitle: "Preserve The Weight.",
    imagePosition: "object-center",
  },
  {
    id: "contact-support",
    label: "Contact & Support",
    href: "/contact/",
    previewImage: "/images/side-badge.webp",
    previewAlt: "Classified damask woven side badge detail",
    previewEyebrow: "Client Care",
    previewTitle: "Direct Concierge.",
    imagePosition: "object-center",
  },
];

const ALL_ORIGIN_LINKS = [...BRAND_LINKS, ...CARE_LINKS];

type OriginMegaMenuProps = {
  onClose: (restoreFocus?: boolean) => void;
};

/**
 * Editorial ORIGIN mega menu matching the 4-column layout:
 * left headline column, serif "THE BRAND" column with hairline dividers,
 * clean sans "CLIENT CARE" column, and full-height dynamic preview card.
 */
export function OriginMegaMenu({ onClose }: OriginMegaMenuProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  const activeItem = hoveredId
    ? (ALL_ORIGIN_LINKS.find((item) => item.id === hoveredId) ?? null)
    : null;

  const preview = activeItem
    ? {
        id: activeItem.id,
        eyebrow: activeItem.previewEyebrow,
        title: activeItem.previewTitle,
        image: activeItem.previewImage,
        imageAlt: activeItem.previewAlt,
        imagePosition: activeItem.imagePosition ?? "object-center",
        href: activeItem.href,
      }
    : DEFAULT_PREVIEW;

  const handleKeyDown = (event: KeyboardEvent<HTMLAnchorElement>, index: number) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const nextIndex = (index + 1) % ALL_ORIGIN_LINKS.length;
      setHoveredId(ALL_ORIGIN_LINKS[nextIndex].id);
      linkRefs.current[nextIndex]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prevIndex = (index + ALL_ORIGIN_LINKS.length - 1) % ALL_ORIGIN_LINKS.length;
      setHoveredId(ALL_ORIGIN_LINKS[prevIndex].id);
      linkRefs.current[prevIndex]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose(true);
    }
  };

  return (
    <div className="mega-content-enter grid h-[468px] w-full grid-cols-[21%_24%_23%_32%] grid-rows-[minmax(0,1fr)] overflow-hidden p-6 xl:h-[520px] xl:p-8">
      {/* Column 1 — Editorial Heading */}
      <div
        onPointerEnter={() => setHoveredId(null)}
        className="flex h-full min-h-0 min-w-0 flex-col border-r !border-[#222222] pr-5 dark:!border-zinc-200 xl:pr-8"
      >
        <div className="pt-8 xl:pt-12">
          <h2 className="text-[1.28rem] font-bold leading-[1.08] tracking-[-0.025em] !text-white dark:!text-[#0a0a0a] xl:text-[1.58rem]">
            Where It All
            <br />
            Began.
          </h2>
          <p className="mt-3 max-w-[180px] text-[11.5px] italic leading-[1.45] !text-[#a1a1aa] dark:!text-zinc-600 xl:text-[12.5px]">
            Built with purpose. Worn with identity.
          </p>
          <Link
            href="/about/"
            onClick={() => onClose(false)}
            className="group/all mt-6 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] !text-[#03bf93] transition-opacity duration-200 hover:opacity-85 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#03bf93] dark:!text-[#027559] dark:focus-visible:ring-[#027559] xl:text-[10.5px]"
          >
            <span>Discover Our Story</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 ease-out group-hover/all:translate-x-0.5 motion-reduce:transition-none"
            >
              →
            </span>
          </Link>
        </div>
      </div>

      {/* Column 2 — THE BRAND (Oversized Serif Links with Hairline Dividers) */}
      <div className="flex h-full min-h-0 min-w-0 flex-col border-r !border-[#222222] px-6 pt-3 dark:!border-zinc-200 xl:px-8 xl:pt-4">
        <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.22em] !text-[#8a8a8a] dark:!text-zinc-500 xl:text-[10px]">
          The Brand
        </p>
        <ul
          className="mt-6 flex flex-col divide-y !divide-[#222222] dark:!divide-zinc-200"
          role="list"
          onPointerLeave={() => setHoveredId(null)}
        >
          {BRAND_LINKS.map((item, idx) => {
            const isActive = hoveredId === item.id;
            return (
              <li key={item.id}>
                <Link
                  ref={(el) => {
                    linkRefs.current[idx] = el;
                  }}
                  href={item.href}
                  onClick={() => onClose(false)}
                  onPointerEnter={() => setHoveredId(item.id)}
                  onFocus={() => setHoveredId(item.id)}
                  onKeyDown={(event) => handleKeyDown(event, idx)}
                  className="group/brand flex items-center justify-between gap-3 py-5 outline-none focus-visible:ring-1 focus-visible:ring-[#03bf93] dark:focus-visible:ring-[#027559] xl:py-6"
                >
                  <span
                    className={`font-serif text-[1.65rem] font-normal leading-none tracking-[-0.015em] transition-[color,font-style] duration-200 ease-out motion-reduce:transition-none xl:text-[1.95rem] ${
                      isActive
                        ? "italic !text-white dark:!text-[#0a0a0a]"
                        : "!text-[#e4e4e7] group-hover/brand:italic group-hover/brand:!text-white dark:!text-zinc-800 dark:group-hover/brand:!text-[#0a0a0a]"
                    }`}
                  >
                    {item.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`inline-block shrink-0 text-sm leading-none !text-[#03bf93] transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none dark:!text-[#027559] ${
                      isActive
                        ? "translate-x-0 opacity-100"
                        : "-translate-x-1.5 opacity-0 group-hover/brand:translate-x-0 group-hover/brand:opacity-100"
                    }`}
                  >
                    →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Column 3 — CLIENT CARE (Clean Sans Links) */}
      <div className="flex h-full min-h-0 min-w-0 flex-col px-6 pt-3 xl:px-8 xl:pt-4">
        <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.22em] !text-[#8a8a8a] dark:!text-zinc-500 xl:text-[10px]">
          Client Care
        </p>
        <ul
          className="mt-6 flex flex-col gap-1.5 xl:gap-2"
          role="list"
          onPointerLeave={() => setHoveredId(null)}
        >
          {CARE_LINKS.map((item, idx) => {
            const globalIndex = BRAND_LINKS.length + idx;
            const isActive = hoveredId === item.id;
            return (
              <li key={item.id}>
                <Link
                  ref={(el) => {
                    linkRefs.current[globalIndex] = el;
                  }}
                  href={item.href}
                  onClick={() => onClose(false)}
                  onPointerEnter={() => setHoveredId(item.id)}
                  onFocus={() => setHoveredId(item.id)}
                  onKeyDown={(event) => handleKeyDown(event, globalIndex)}
                  className="group/care flex items-center justify-between gap-2 py-2 outline-none focus-visible:ring-1 focus-visible:ring-[#03bf93] dark:focus-visible:ring-[#027559]"
                >
                  <span
                    className={`truncate text-[13.5px] font-normal tracking-[-0.01em] transition-colors duration-200 ease-out motion-reduce:transition-none xl:text-[14.5px] ${
                      isActive
                        ? "!text-[#03bf93] dark:!text-[#027559]"
                        : "!text-[#e4e4e7] group-hover/care:!text-[#03bf93] dark:!text-zinc-800 dark:group-hover/care:!text-[#027559]"
                    }`}
                  >
                    {item.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`inline-block shrink-0 text-xs leading-none !text-[#03bf93] transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none dark:!text-[#027559] ${
                      isActive
                        ? "translate-x-0 opacity-100"
                        : "-translate-x-1 opacity-0 group-hover/care:translate-x-0 group-hover/care:opacity-100"
                    }`}
                  >
                    →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Column 4 — Full-Height Editorial Preview Card */}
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
