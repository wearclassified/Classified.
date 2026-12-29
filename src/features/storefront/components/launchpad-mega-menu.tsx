"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";

type LaunchpadIconId = "tee" | "hoodie" | "calendar" | "book";

type LaunchpadItem = {
  id: string;
  label: string;
  href: string;
  icon: LaunchpadIconId;
  previewImage: string;
  previewAlt: string;
  previewEyebrow: string;
  previewTitle: string;
  imagePosition?: string;
};

const DEFAULT_PREVIEW = {
  id: "default-launchpad",
  eyebrow: "06 Style Profiles · Launchpad",
  title: "The Style Index.",
  image: "/images/subcategory-hoodie-heavyweight.webp",
  alt: "Classified heavyweight black hoodie campaign teaser",
  imagePosition: "object-top",
  href: "/drops/latest/",
};

const LAUNCHPAD_ITEMS: LaunchpadItem[] = [
  {
    id: "latest-drop",
    label: "Latest Drop",
    href: "/drops/latest/",
    icon: "tee",
    previewImage: "/images/product-core-oversized-tee.webp",
    previewAlt: "Classified ST-01 Concrete Uniform poster",
    previewEyebrow: "Now Showing · 04 Styles",
    previewTitle: "ST-01 · Concrete Uniform.",
    imagePosition: "object-top",
  },
  {
    id: "upcoming-drops",
    label: "Upcoming Drops",
    href: "/drops/upcoming/",
    icon: "hoodie",
    previewImage: "/images/product-utility-cargo-pant.webp",
    previewAlt: "Classified ST-05 Utility Cargo poster",
    previewEyebrow: "In Preview · 02 Styles",
    previewTitle: "ST-05 · Utility Cargo.",
    imagePosition: "object-center",
  },
  {
    id: "drop-calendar",
    label: "Drop Calendar",
    href: "/drops/calendar/",
    icon: "calendar",
    previewImage: "/images/subcategory-hoodie-heavyweight.webp",
    previewAlt: "Classified release slate calendar preview",
    previewEyebrow: "Release Slate · 06 Entries",
    previewTitle: "Style Release Calendar.",
    imagePosition: "object-top",
  },
  {
    id: "release-stories",
    label: "Release Stories",
    href: "/drops/stories/",
    icon: "book",
    previewImage: "/images/campaign-dhaka.webp",
    previewAlt: "Classified Dhaka release campaign story",
    previewEyebrow: "Storylines · 06 Chapters",
    previewTitle: "Behind Each Style.",
    imagePosition: "object-center",
  },
];

function LaunchpadOutlineIcon({ icon, className }: { icon: LaunchpadIconId; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {icon === "tee" ? (
        <>
          <path d="M10.5 5.2 7 7 3.8 10.7 6.8 13l1.7-1.6V22.8h11V11.4l1.7 1.6 3-2.3L21 7l-3.5-1.8a3.6 3.6 0 0 1-7 0Z" />
          <path d="M10.5 5.2a3.6 3.6 0 0 0 7 0" />
        </>
      ) : icon === "hoodie" ? (
        <>
          <path d="M10 6.8c0-2 1.8-3.3 4-3.3s4 1.3 4 3.3c0 1.4-1.2 2.4-4 2.4s-4-1-4-2.4Z" />
          <path d="M10 7.4 6.6 9.2 4.6 18.6l3 .9L9 13.8V23.2h10V13.8l1.4 5.7 3-.9-2-9.4L18 7.4" />
          <path d="M12.6 9.3v3.3M15.4 9.3v3.3" />
          <path d="M10.8 17.5h6.4l.8 3H10l.8-3Z" />
        </>
      ) : icon === "calendar" ? (
        <>
          <rect x="4" y="6.5" width="20" height="17" rx="2.4" />
          <path d="M4 11.2h20M9 4.5v3.6M19 4.5v3.6" />
          <circle cx="9.2" cy="15.4" r="0.6" fill="currentColor" stroke="none" />
          <circle cx="14" cy="15.4" r="0.6" fill="currentColor" stroke="none" />
          <circle cx="18.8" cy="15.4" r="0.6" fill="currentColor" stroke="none" />
          <circle cx="9.2" cy="19.3" r="0.6" fill="currentColor" stroke="none" />
          <circle cx="14" cy="19.3" r="0.6" fill="currentColor" stroke="none" />
          <circle cx="18.8" cy="19.3" r="0.6" fill="currentColor" stroke="none" />
        </>
      ) : (
        <>
          <path d="M14 8.2c-2-1.8-5.3-2.5-9-1.9v14.8c3.7-.6 7 .1 9 1.9 2-1.8 5.3-2.5 9-1.9V6.3c-3.7-.6-7 .1-9 1.9Z" />
          <path d="M14 8.2V23" />
          <path d="M7.6 10.6c1.6-.2 3.1 0 4.2.6M7.6 14c1.6-.2 3.1 0 4.2.6M20.4 10.6c-1.6-.2-3.1 0-4.2.6M20.4 14c-1.6-.2-3.1 0-4.2.6" />
        </>
      )}
    </svg>
  );
}

type LaunchpadMegaMenuProps = {
  onClose: (restoreFocus?: boolean) => void;
};

/**
 * Editorial LAUNCHPAD mega menu matching ShopMegaMenu dimensions:
 * left headline column, four full-row release links with outline icons and
 * hairline dividers, and right portrait preview card that responds to hover.
 */
export function LaunchpadMegaMenu({ onClose }: LaunchpadMegaMenuProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  const activeItem = hoveredId
    ? (LAUNCHPAD_ITEMS.find((item) => item.id === hoveredId) ?? null)
    : null;

  const preview = activeItem
    ? {
        id: activeItem.id,
        eyebrow: activeItem.previewEyebrow,
        title: activeItem.previewTitle,
        image: activeItem.previewImage,
        alt: activeItem.previewAlt,
        imagePosition: activeItem.imagePosition ?? "object-center",
        href: activeItem.href,
      }
    : DEFAULT_PREVIEW;

  const handleKeyDown = (event: KeyboardEvent<HTMLAnchorElement>, index: number) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const nextIndex = (index + 1) % LAUNCHPAD_ITEMS.length;
      setHoveredId(LAUNCHPAD_ITEMS[nextIndex].id);
      linkRefs.current[nextIndex]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prevIndex = (index + LAUNCHPAD_ITEMS.length - 1) % LAUNCHPAD_ITEMS.length;
      setHoveredId(LAUNCHPAD_ITEMS[prevIndex].id);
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
            What&apos;s Next.
          </h2>
          <p className="mt-2.5 max-w-[180px] text-[11.5px] italic leading-[1.45] !text-[#a1a1aa] dark:!text-zinc-600 xl:text-[12.5px]">
            The next chapter starts here.
          </p>
          <Link
            href="/drops/latest/"
            onClick={() => onClose(false)}
            className="group/all mt-6 inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] !text-[#03bf93] transition-opacity duration-200 hover:opacity-85 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#03bf93] dark:!text-[#027559] dark:focus-visible:ring-[#027559] xl:text-[11px]"
          >
            <span>Explore Styles</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 ease-out group-hover/all:translate-x-0.5 motion-reduce:transition-none"
            >
              →
            </span>
          </Link>
        </div>
      </div>

      {/* Middle Column — Four Full-Row Release Links with Hairline Dividers */}
      <div className="h-full min-h-0 min-w-0 px-6 xl:px-10">
        <ul
          className="grid h-full min-h-0 grid-rows-[repeat(4,minmax(0,1fr))] divide-y !divide-[#222222] dark:!divide-zinc-200"
          role="list"
          onPointerLeave={() => setHoveredId(null)}
        >
          {LAUNCHPAD_ITEMS.map((item, index) => {
            const isActive = hoveredId === item.id;
            return (
              <li key={item.id} className="flex h-full min-h-0 w-full items-stretch">
                <Link
                  ref={(el) => {
                    linkRefs.current[index] = el;
                  }}
                  href={item.href}
                  onClick={() => onClose(false)}
                  onPointerEnter={() => setHoveredId(item.id)}
                  onFocus={() => setHoveredId(item.id)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  className="group/launch flex h-full w-full items-center gap-5 px-2 outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#03bf93] dark:focus-visible:ring-[#027559] xl:gap-6 xl:px-3"
                >
                  <LaunchpadOutlineIcon
                    icon={item.icon}
                    className={`h-7 w-7 shrink-0 transition-colors duration-200 ease-out motion-reduce:transition-none xl:h-8 xl:w-8 ${
                      isActive
                        ? "!text-[#03bf93] dark:!text-[#027559]"
                        : "!text-[#9a9a9a] group-hover/launch:!text-[#03bf93] dark:!text-zinc-500 dark:group-hover/launch:!text-[#027559]"
                    }`}
                  />
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={`truncate text-[14px] font-semibold tracking-[-0.015em] transition-colors duration-200 ease-out motion-reduce:transition-none xl:text-[15.5px] ${
                        isActive
                          ? "!text-[#03bf93] dark:!text-[#027559]"
                          : "!text-[#f5f5f5] group-hover/launch:!text-[#03bf93] dark:!text-[#0a0a0a] dark:group-hover/launch:!text-[#027559]"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`inline-block shrink-0 text-[13px] leading-none !text-[#03bf93] transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none dark:!text-[#027559] xl:text-[14px] ${
                        isActive
                          ? "translate-x-0 opacity-100"
                          : "-translate-x-1 opacity-0 group-hover/launch:translate-x-0 group-hover/launch:opacity-100"
                      }`}
                    >
                      →
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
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
            alt={preview.alt}
            loading="eager"
            decoding="async"
            className={`mega-img-enter absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover/preview:scale-[1.02] motion-reduce:transition-none ${preview.imagePosition}`}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
          />
          <span className="sr-only">Open</span>
          <span className="absolute inset-x-4 bottom-4 flex flex-col gap-1">
            <span
              key={preview.eyebrow}
              className="mega-img-enter font-mono text-[9px] font-semibold uppercase tracking-[0.18em] !text-[#03bf93]"
            >
              {preview.eyebrow}
            </span>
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
