"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { formatCurrencyPrice, useCurrency } from "../currency";
import { getDiscountPercent, type StoreProduct } from "../data/catalog";
import { useStorefrontWishlist } from "../hooks/use-storefront-wishlist";
import { StoreIcon } from "./store-icon";
import { useStorefrontActions } from "./storefront-page-shell";

const SECTION_LINKS = [
  { id: "gallery", label: "Looks" },
  { id: "details", label: "Details" },
  { id: "craft", label: "Craft" },
  { id: "fit", label: "Fit" },
  { id: "care", label: "Care" },
  { id: "reviews", label: "Reviews" },
] as const;

type SectionId = (typeof SECTION_LINKS)[number]["id"];

const COLOR_OPTIONS = [
  { id: "black", label: "Black", hex: "#0b0b0b" },
  { id: "off-white", label: "Off-White", hex: "#ffffff" },
] as const;

function splitFormattedPrice(formatted: string): { symbol: string; amount: string } {
  const match = formatted.match(/^([^0-9]+)(.*)$/);
  if (!match) return { symbol: "", amount: formatted };
  return { symbol: match[1], amount: match[2] };
}

type ColorId = (typeof COLOR_OPTIONS)[number]["id"];

const APPAREL_SIZES = ["M", "L", "XL", "2XL", "3XL", "4XL"] as const;
const FOOTWEAR_SIZES = ["40", "41", "42", "43", "44", "45"] as const;
const ONE_SIZE = ["One Size"] as const;

const FREE_DELIVERY_THRESHOLD_BDT = 5000;

function subscribeThemeClass(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getIsDarkSnapshot(): boolean {
  return document.documentElement.classList.contains("dark");
}

function getServerIsDarkSnapshot(): boolean {
  return false;
}

function computeFlipTransform(fromRect: DOMRect, toRect: DOMRect): string {
  const fromCx = fromRect.left + fromRect.width / 2;
  const fromCy = fromRect.top + fromRect.height / 2;
  const toCx = toRect.left + toRect.width / 2;
  const toCy = toRect.top + toRect.height / 2;
  const dx = fromCx - toCx;
  const dy = fromCy - toCy;
  const sx = fromRect.width / Math.max(1, toRect.width);
  const sy = fromRect.height / Math.max(1, toRect.height);
  const s = Math.max(0.05, Math.min(sx, sy));
  return `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
}

function getSizeOptions(product: StoreProduct): readonly string[] {
  const dirCats = product.directoryCategories ?? [];
  if (dirCats.includes("footwear")) return FOOTWEAR_SIZES;
  if (dirCats.includes("add-ons") || dirCats.includes("carrywear")) return ONE_SIZE;
  return APPAREL_SIZES;
}

function getDefaultSize(options: readonly string[]): string {
  if (options.includes("M")) return "M";
  if (options.includes("42")) return "42";
  return options[0] ?? "M";
}

function isApparelProduct(product: StoreProduct): boolean {
  const dirCats = product.directoryCategories ?? [];
  return !dirCats.includes("footwear") && !dirCats.includes("add-ons") && !dirCats.includes("carrywear");
}

function EditorialAccordion({
  title,
  open,
  onToggle,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-[#CCCAC2] dark:border-[#242424]">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-[15.5px] font-normal text-zinc-900 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-zinc-200 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93]"
      >
        <span>{title}</span>
        <span
          aria-hidden="true"
          className={`inline-block shrink-0 font-sans text-[22px] font-light leading-none text-zinc-800 transition-transform duration-200 dark:text-zinc-400 ${
            open ? "rotate-45 text-[#027559] dark:text-[#03bf93]" : ""
          }`}
        >
          +
        </span>
      </button>
      {open ? (
        <div className="pb-4 text-[13px] leading-relaxed text-zinc-600 dark:text-neutral-400">
          {children}
        </div>
      ) : null}
    </div>
  );
}

function SerifLink({
  href,
  children,
  onClick,
  className = "",
}: {
  href?: string;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  const classes = `inline-block cursor-pointer border-b-[1.5px] border-[#027559] pb-[2px] font-serif text-[17.5px] italic font-medium leading-tight text-zinc-900 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:border-[#03bf93] dark:text-zinc-100 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93] ${className}`;

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      {children}
    </button>
  );
}

/**
 * Editorial luxury product detail page: seamless borderless 3-column hero
 * above the fold, followed by material, construction, fit, care, and reviews
 * paired with a sticky right buy rail below the fold.
 */
export function ProductDetailsPage({ product }: { product: StoreProduct }) {
  const currency = useCurrency();
  const { addToCart } = useStorefrontActions();
  const { wishlist, toggleWishlist } = useStorefrontWishlist();

  const sizeOptions = useMemo(() => getSizeOptions(product), [product]);
  const [selectedSize, setSelectedSize] = useState<string>(() => getDefaultSize(sizeOptions));
  const [selectedColor, setSelectedColor] = useState<ColorId>("black");
  const [colorOverride, setColorOverride] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<SectionId>("gallery");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [careOpen, setCareOpen] = useState<"care" | "shipping" | "exchange" | null>(null);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviewName, setReviewName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [justAdded, setJustAdded] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxClosing, setLightboxClosing] = useState(false);
  const [lightboxDirection, setLightboxDirection] = useState<"open" | "next" | "prev">("open");
  const [floatingNavTop, setFloatingNavTop] = useState(72);
  const [isNavStuck, setIsNavStuck] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const closeTimerRef = useRef<number | null>(null);
  const sectionNavRef = useRef<HTMLElement | null>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lightboxFrameRef = useRef<HTMLDivElement | null>(null);
  const originRectRef = useRef<DOMRect | null>(null);
  const shouldPlayOpenFlipRef = useRef(false);

  const openLightbox = useCallback((idx: number) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    originRectRef.current = thumbRefs.current[idx]?.getBoundingClientRect() ?? null;
    shouldPlayOpenFlipRef.current = true;
    setLightboxClosing(false);
    setLightboxDirection("open");
    setLightboxIndex(idx);
  }, []);

  const closeLightbox = useCallback(() => {
    if (lightboxClosing || lightboxIndex === null) return;
    setLightboxClosing(true);

    const frame = lightboxFrameRef.current;
    const targetRect = thumbRefs.current[lightboxIndex]?.getBoundingClientRect();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let delay = 220;
    if (frame && targetRect && !reduceMotion && typeof frame.animate === "function") {
      const frameRect = frame.getBoundingClientRect();
      const endTransform = computeFlipTransform(targetRect, frameRect);
      frame.getAnimations().forEach((anim) => anim.cancel());
      frame.animate(
        [
          { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
          { transform: endTransform, opacity: 0.96 },
        ],
        {
          duration: 340,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        },
      );
      delay = 340;
    }

    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setLightboxIndex(null);
      setLightboxClosing(false);
    }, delay);
  }, [lightboxClosing, lightboxIndex]);

  useLayoutEffect(() => {
    if (lightboxIndex === null || !shouldPlayOpenFlipRef.current) return;
    shouldPlayOpenFlipRef.current = false;

    const frame = lightboxFrameRef.current;
    const originRect = originRectRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!frame || !originRect || reduceMotion || typeof frame.animate !== "function") return;

    const frameRect = frame.getBoundingClientRect();
    const startTransform = computeFlipTransform(originRect, frameRect);
    frame.getAnimations().forEach((anim) => anim.cancel());
    frame.animate(
      [
        { transform: startTransform, opacity: 0.96 },
        { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
      ],
      {
        duration: 420,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "both",
      },
    );
  }, [lightboxIndex]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const isSaved = wishlist.has(product.id);
  const apparel = isApparelProduct(product);
  const activeColor = COLOR_OPTIONS.find((item) => item.id === selectedColor) ?? COLOR_OPTIONS[0];
  const discountPercent = getDiscountPercent(product.price, product.originalPrice);
  const hasDualCutout = Boolean(product.heroImageLight && product.heroImageDark);
  const isDarkMode = useSyncExternalStore(
    subscribeThemeClass,
    getIsDarkSnapshot,
    getServerIsDarkSnapshot,
  );
  const effectiveColor: ColorId = colorOverride
    ? selectedColor
    : hasDualCutout && isDarkMode
      ? "off-white"
      : "black";
  const hasAlternateFitImage = Boolean(product.hoverImage && product.hoverImage !== product.image);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1400);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const shortComposition = useMemo(() => {
    const raw = product.composition ?? "";
    if (!raw) return "";
    if (raw.toLowerCase().includes("cotton")) return "Cotton";
    if (raw.toLowerCase().includes("leather")) return "Leather";
    if (raw.toLowerCase().includes("nylon")) return "Nylon";
    if (raw.toLowerCase().includes("steel")) return "316L Steel";
    if (raw.toLowerCase().includes("eva")) return "EVA Foam";
    if (raw.toLowerCase().includes("acetate")) return "Acetate";
    return raw.split(",")[0];
  }, [product.composition]);

  const specSummary = product.gsm
    ? `${product.gsm} GSM${shortComposition ? ` · ${shortComposition}` : ""}`
    : (product.composition ?? "Classified. Essential");

  const materialPoints = useMemo(() => {
    const points: string[] = [];
    if (product.gsm) points.push(`Body fabric — ${product.gsm} GSM`);
    if (product.composition) points.push(product.composition);
    if (product.fit) points.push(product.fit);
    if (apparel) {
      points.push("Pre-shrunk construction");
      points.push("Smooth matte finish");
    } else if (product.specs?.[0]) {
      points.push(product.specs[0]);
    }
    return points;
  }, [apparel, product.composition, product.fit, product.gsm, product.specs]);

  const materialImage = apparel ? "/images/pdp-material-fabric.webp" : product.image;
  const craftLeftImage = apparel ? "/images/pdp-craft-collar.webp" : (product.hoverImage ?? product.image);
  const craftRightImage = apparel ? "/images/pdp-craft-hem.webp" : "/images/pdp-packaging-box.webp";
  const craftLeftCaption = apparel
    ? "10×30mm woven damask side badge"
    : (product.specs?.[0] ?? "Precision build & hardware");
  const craftRightCaption = apparel
    ? "Double-needle cover-stitch hem & finish"
    : "Matte black magnetic rigid box";
  const fitSecondImage = product.hoverImage ?? product.image;

  const galleryImages = useMemo(() => {
    const raw: { src: string; alt: string; caption: string; isCutout?: boolean }[] = [];

    if (hasDualCutout) {
      if (effectiveColor === "off-white") {
        raw.push({
          src: product.heroImageDark!,
          alt: `${product.name} off-white studio cutout`,
          caption: "Off-White edition",
          isCutout: true,
        });
        return raw;
      }

      raw.push({
        src: product.heroImageLight!,
        alt: `${product.name} black studio cutout`,
        caption: "Black edition",
        isCutout: true,
      });
    }

    raw.push({ src: product.image, alt: product.imageAlt, caption: "Primary view" });

    if (product.hoverImage && product.hoverImage !== product.image) {
      raw.push({
        src: product.hoverImage,
        alt: `${product.name} alternate view`,
        caption: "Alternate angle",
      });
    }

    if (apparel) {
      raw.push(
        {
          src: "/images/pdp-material-fabric.webp",
          alt: `${product.name} jersey weave macro`,
          caption: "Fabric weave",
        },
        {
          src: "/images/pdp-craft-hem.webp",
          alt: `${product.name} double-needle hem detail`,
          caption: "Hem & damask tab",
        },
      );
    } else {
      raw.push({
        src: "/images/pdp-packaging-box.webp",
        alt: "Classified matte black magnetic rigid box",
        caption: "Packaging",
      });
    }

    const seen = new Set<string>();
    return raw.filter((item) => {
      if (seen.has(item.src)) return false;
      seen.add(item.src);
      return true;
    });
  }, [
    apparel,
    effectiveColor,
    hasDualCutout,
    product.heroImageDark,
    product.heroImageLight,
    product.hoverImage,
    product.image,
    product.imageAlt,
    product.name,
  ]);

  const stepLightbox = useCallback(
    (delta: 1 | -1) => {
      setLightboxDirection(delta === 1 ? "next" : "prev");
      setLightboxIndex((curr) =>
        curr === null ? null : (curr + delta + galleryImages.length) % galleryImages.length,
      );
    },
    [galleryImages.length],
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowRight") {
        stepLightbox(1);
      } else if (event.key === "ArrowLeft") {
        stepLightbox(-1);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [closeLightbox, lightboxIndex, stepLightbox]);

  useEffect(() => {
    let rafId = 0;

    const updateActiveSection = () => {
      rafId = 0;

      // Measure the live desktop header bottom so the sticky section bar docks cleanly below it
      // whether the announcement bar is visible or dismissed.
      if (window.innerWidth >= 1024) {
        const headerEl = document.querySelector<HTMLElement>("header.store-header.lg\\:block");
        const headerBottom = headerEl
          ? Math.max(0, Math.round(headerEl.getBoundingClientRect().bottom))
          : 72;
        setFloatingNavTop(headerBottom);
        const navEl = sectionNavRef.current;
        if (navEl) {
          setIsNavStuck(navEl.getBoundingClientRect().top <= headerBottom + 2);
        }
      } else {
        setIsNavStuck(false);
      }

      const galleryEl = document.getElementById("gallery");
      const reviewsEl = document.getElementById("reviews");
      if (galleryEl && reviewsEl) {
        const startTop = galleryEl.getBoundingClientRect().top;
        const endBottom = reviewsEl.getBoundingClientRect().bottom - window.innerHeight;
        const total = Math.max(1, endBottom - startTop);
        const progress = Math.min(1, Math.max(0, -startTop / total));
        setScrollProgress(progress);
      }

      if (reviewsEl && reviewsEl.getBoundingClientRect().bottom <= window.innerHeight + 80) {
        setActiveSection("reviews");
        return;
      }

      const probeY =
        window.innerWidth < 1024
          ? Math.min(window.innerHeight * 0.42, 360)
          : window.innerHeight * 0.36;
      let current: SectionId = SECTION_LINKS[0].id;

      for (const link of SECTION_LINKS) {
        const el = document.getElementById(link.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= probeY) {
          current = link.id;
        }
      }

      setActiveSection(current);
    };

    const onScrollOrResize = (event?: Event) => {
      // Ignore tiny inner horizontal carousels/nav bars so only vertical page scrolling updates active tab.
      if (
        event?.target instanceof HTMLElement &&
        event.target !== document.body &&
        event.target !== document.documentElement &&
        event.target.scrollHeight <= event.target.clientHeight + 50
      ) {
        return;
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActiveSection);
      }
    };

    const headerEl = document.querySelector<HTMLElement>("header.store-header.lg\\:block");
    const stickyShellEl = headerEl?.closest<HTMLElement>(".sticky");
    const resizeObserver =
      typeof ResizeObserver !== "undefined" && (stickyShellEl || headerEl)
        ? new ResizeObserver(() => onScrollOrResize())
        : null;
    if (resizeObserver && stickyShellEl) {
      resizeObserver.observe(stickyShellEl);
    } else if (resizeObserver && headerEl) {
      resizeObserver.observe(headerEl);
    }

    const attrObserver = new MutationObserver(() => onScrollOrResize());
    attrObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-top-bar"],
    });

    updateActiveSection();
    // Capture-phase scroll listener catches scrolling whether it occurs on window, html, or body.
    document.addEventListener("scroll", onScrollOrResize, { passive: true, capture: true });
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      attrObserver.disconnect();
      document.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, []);

  const scrollToSection = (id: SectionId) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleReviewSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reviewName.trim() || !reviewText.trim()) return;
    setReviewSubmitted(true);
    setReviewFormOpen(false);
    setReviewName("");
    setReviewText("");
  };

  const renderBuyBox = () => (
    <div className="flex w-full flex-col">
      {/* Price */}
      <div className="flex flex-wrap items-baseline gap-3">
        <p className="font-serif text-[clamp(2.45rem,3.3vw,3.05rem)] font-semibold leading-none tracking-[-0.015em] text-zinc-950 lining-nums tabular-nums dark:text-white">
          {product.comingSoon ? (
            "Coming soon"
          ) : (
            (() => {
              const { symbol, amount } = splitFormattedPrice(
                formatCurrencyPrice(product.price ?? 0, currency),
              );
              return (
                <>
                  {symbol ? (
                    <span className="mr-[2px] align-[0.01em] font-sans text-[0.78em] font-medium">
                      {symbol}
                    </span>
                  ) : null}
                  <span>{amount}</span>
                </>
              );
            })()
          )}
        </p>
        {!product.comingSoon && product.originalPrice && discountPercent ? (
          <div className="flex items-center gap-2">
            <span className="font-sans text-[12.5px] text-zinc-400 line-through lining-nums tabular-nums dark:text-neutral-500">
              {formatCurrencyPrice(product.originalPrice, currency)}
            </span>
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#027559] dark:text-[#03bf93]">
              −{discountPercent}%
            </span>
          </div>
        ) : null}
      </div>

      {/* Color Swatches — auto-syncs Black (light mode) / Off-White (dark mode) until overridden */}
      <div className="mt-8">
        <p className="font-sans text-[12px] font-normal uppercase tracking-[0.14em] text-zinc-700 dark:text-neutral-300">
          Color —{" "}
          {hasDualCutout && !colorOverride ? (
            <>
              <span className="font-medium text-zinc-950 dark:hidden">Black</span>
              <span className="hidden font-medium text-white dark:inline">Off-White</span>
            </>
          ) : (
            <span className="font-medium text-zinc-950 dark:text-white">{activeColor.label}</span>
          )}
        </p>
        <div className="mt-3.5 flex items-center gap-2.5">
          {COLOR_OPTIONS.map((option) => {
            const isOverrideActive = selectedColor === option.id;
            const ringClass =
              hasDualCutout && !colorOverride
                ? option.id === "black"
                  ? "border-[1.5px] border-[#027559] dark:border-[#2c2c2c] dark:hover:border-zinc-400"
                  : "border border-zinc-300/90 hover:border-zinc-900 dark:border-[1.5px] dark:border-[#03bf93]"
                : isOverrideActive
                  ? "border-[1.5px] border-[#027559] dark:border-[#03bf93]"
                  : "border border-zinc-300/90 hover:border-zinc-900 dark:border-[#2c2c2c] dark:hover:border-zinc-400";
            return (
              <button
                key={option.id}
                type="button"
                aria-label={`Select color ${option.label}`}
                aria-pressed={colorOverride ? isOverrideActive : option.id === "black"}
                onClick={() => {
                  setSelectedColor(option.id);
                  setColorOverride(true);
                }}
                className={`inline-flex h-[46px] w-[46px] cursor-pointer items-center justify-center rounded-none p-[3px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93] ${ringClass}`}
              >
                <span
                  style={{ backgroundColor: option.hex }}
                  className={`block h-full w-full ${
                    option.id === "off-white"
                      ? "border border-zinc-300/70 dark:border-transparent"
                      : "border border-black/10 dark:border-white/20"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Size Selector */}
      {!product.comingSoon ? (
        <div className="mt-10">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-sans text-[12px] font-normal uppercase tracking-[0.14em] text-zinc-700 dark:text-neutral-300">
              Select Size
            </span>
            <SerifLink href="/size-guide/">Size guide</SerifLink>
          </div>
          <div
            className={`mt-4 flex flex-wrap items-center gap-y-2 ${
              sizeOptions.length > 1 ? "justify-between gap-x-2" : "justify-start"
            }`}
          >
            {sizeOptions.map((item) => {
              const active = selectedSize === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedSize(item)}
                  className={`min-h-9 cursor-pointer border-b-[2px] px-1.5 pb-1.5 font-sans text-[13.5px] uppercase tracking-[0.06em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93] ${
                    active
                      ? "border-[#027559] font-medium text-zinc-950 dark:border-[#03bf93] dark:text-white"
                      : "border-transparent font-normal text-zinc-800 hover:text-zinc-950 dark:text-neutral-300 dark:hover:text-white"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="mt-8 font-sans text-sm leading-relaxed text-zinc-600 dark:text-neutral-400">
          Part of the upcoming Drop 01 preview collection. Not yet open for orders.
        </p>
      )}

      {/* Add to Bag + Wishlist Row */}
      <div className="mt-9 flex items-stretch gap-3">
        <button
          type="button"
          disabled={product.comingSoon}
          onClick={() => {
            addToCart(product, selectedSize);
            setJustAdded(true);
          }}
          className="flex h-[54px] flex-1 cursor-pointer items-center justify-center rounded-none bg-black px-5 font-sans text-[12.5px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F2] dark:bg-white dark:text-black dark:hover:bg-zinc-200 dark:focus-visible:ring-[#03bf93] dark:focus-visible:ring-offset-black"
        >
          {product.comingSoon ? "Coming Soon" : justAdded ? "Added ✓" : "Add to Bag"}
        </button>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={isSaved}
          aria-label={`${isSaved ? "Remove" : "Save"} ${product.name} ${isSaved ? "from" : "to"} wishlist`}
          className={`inline-flex h-[54px] w-[54px] shrink-0 cursor-pointer items-center justify-center rounded-none border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93] ${
            isSaved
              ? "border-[#027559] bg-[#027559]/10 text-[#027559] dark:border-[#03bf93] dark:bg-[#03bf93]/15 dark:text-[#03bf93]"
              : "border-zinc-900 bg-transparent text-zinc-950 hover:bg-zinc-950/5 dark:border-white/60 dark:text-white dark:hover:border-white"
          }`}
        >
          <StoreIcon name="heart" size={21} className={isSaved ? "fill-current" : ""} />
        </button>
      </div>

      {/* Product details accordion */}
      <div className="mt-9">
        <EditorialAccordion
          title="Product details"
          open={detailsOpen}
          onToggle={() => setDetailsOpen((prev) => !prev)}
        >
          {product.description ? <p className="mb-3">{product.description}</p> : null}
          {product.specs?.length ? (
            <ul className="space-y-1.5">
              {product.specs.map((spec) => (
                <li key={spec} className="flex items-start gap-2">
                  <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
                    ―
                  </span>
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </EditorialAccordion>
      </div>
    </div>
  );

  return (
    <div className="bg-[#F6F5F2] text-zinc-950 transition-colors dark:bg-[#080808] dark:text-[#f5f5f5]">
      <div className="w-full lg:grid lg:grid-cols-[minmax(0,1fr)_clamp(330px,26vw,410px)] lg:gap-10 lg:px-8 xl:gap-14 xl:px-16">
        {/* LEFT COLUMN: Seamless Hero (Title + Portrait) + Narrative Sections */}
        <div className="min-w-0">
          <section
            aria-label={product.name}
            className="flex flex-row items-stretch lg:grid lg:min-h-[calc(100dvh-72px)] lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-6 xl:gap-10"
          >
            {/* Left Editorial Serif Title */}
            <div className="relative z-10 flex w-[45%] shrink-0 flex-col justify-start pl-4 pr-1 pt-8 sm:w-[44%] sm:pl-8 sm:pt-12 lg:order-1 lg:w-auto lg:justify-center lg:px-0 lg:py-10">
              <div>
                <h1 className="text-balance font-serif text-[clamp(2.2rem,9.2vw,5.8rem)] font-medium leading-[0.92] tracking-[-0.03em] text-zinc-950 lg:text-[clamp(2.85rem,6.1vw,5.8rem)] dark:text-white">
                  {product.name}.
                </h1>
                <p className="mt-2.5 font-sans text-[13.5px] font-normal leading-snug tracking-[-0.01em] text-zinc-900 sm:mt-3.5 sm:text-[16px] lg:mt-4 lg:text-[20px] xl:text-[21px] dark:text-zinc-200">
                  {product.categoryLabel ?? product.tagline ?? "Classified. Essential"}
                </p>
                <p className="mt-2 font-sans text-[11.5px] font-normal tracking-[0.04em] text-zinc-600 sm:text-[12.5px] lg:mt-3.5 lg:tracking-[0.06em] xl:text-[13px] dark:text-neutral-400">
                  {specSummary}
                </p>
              </div>
            </div>

            {/* Center / Right Portrait */}
            <div
              className={`flex min-w-0 flex-1 items-end justify-end lg:order-2 lg:justify-center lg:pt-2 ${
                hasDualCutout ? "pt-1 pr-2 sm:pr-6 lg:pr-0" : "pt-0"
              }`}
            >
              {hasDualCutout ? (
                <div className="relative -ml-4 aspect-[4/5] w-[calc(100%+1rem)] max-w-[330px] bg-transparent sm:ml-0 sm:w-full sm:max-w-[380px] lg:max-h-[calc(100dvh-80px)] lg:max-w-[min(100%,calc((100dvh-80px)*0.82))]">
                  {colorOverride ? (
                    <Image
                      src={
                        selectedColor === "off-white"
                          ? product.heroImageDark!
                          : product.heroImageLight!
                      }
                      alt={product.imageAlt}
                      fill
                      priority
                      unoptimized
                      sizes="(max-width: 1023px) 58vw, 44vw"
                      className="object-contain object-bottom"
                    />
                  ) : (
                    <>
                      <Image
                        src={product.heroImageLight!}
                        alt={product.imageAlt}
                        fill
                        priority
                        unoptimized
                        sizes="(max-width: 1023px) 58vw, 44vw"
                        className="object-contain object-bottom dark:hidden"
                      />
                      <Image
                        src={product.heroImageDark!}
                        alt={product.imageAlt}
                        fill
                        priority
                        unoptimized
                        sizes="(max-width: 1023px) 58vw, 44vw"
                        className="hidden object-contain object-bottom dark:block"
                      />
                    </>
                  )}
                </div>
              ) : (
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-200 dark:bg-zinc-900 sm:aspect-[4/5] lg:max-h-[calc(100dvh-80px)] lg:max-w-[min(100%,calc((100dvh-80px)*0.8))]">
                  <Image
                    src={product.image}
                    alt={product.imageAlt}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1023px) 55vw, 44vw"
                    className="object-cover object-top"
                  />
                </div>
              )}
            </div>
          </section>

          {/* BELOW-THE-FOLD: Editorial Narrative (starts right below mobile hero) */}
          <div className="px-4 pb-[210px] pt-6 sm:px-8 lg:border-t lg:border-[#DEDCD5] lg:px-0 lg:pb-24 lg:pt-10 dark:lg:border-[#1f1f1f]">
          {/* Desktop Sticky Section Jump Bar (locks cleanly underneath top header on scroll) */}
          <nav
            ref={sectionNavRef}
            aria-label="Product sections"
            data-stuck={isNavStuck ? "true" : "false"}
            style={{ top: `${floatingNavTop}px` }}
            className={`sticky z-[25] hidden items-center justify-between gap-6 border-b py-3.5 transition-[background-color,border-color,box-shadow] duration-200 motion-reduce:transition-none lg:flex ${
              isNavStuck
                ? "border-[#DEDCD5] bg-[#F6F5F2]/95 shadow-[0_10px_24px_-18px_rgba(0,0,0,0.28)] backdrop-blur-md dark:border-[#242424] dark:bg-[#070707]/95 dark:shadow-[0_10px_24px_-16px_rgba(0,0,0,0.85)]"
                : "border-[#DEDCD5] bg-transparent dark:border-[#1f1f1f]"
            }`}
          >
            {/* Mask cropped imagery behind the floating top header pills once docked */}
            <span
              aria-hidden="true"
              style={{ height: `${floatingNavTop}px` }}
              className={`pointer-events-none absolute inset-x-0 bottom-full bg-[#F6F5F2]/95 backdrop-blur-md transition-opacity duration-200 motion-reduce:transition-none dark:bg-[#070707]/95 ${
                isNavStuck ? "opacity-100" : "opacity-0"
              }`}
            />

            <div className="scrollbar-hide flex min-w-0 items-center gap-4 overflow-x-auto sm:gap-5">
              {SECTION_LINKS.map((link, index) => {
                const active = activeSection === link.id;
                return (
                  <Fragment key={link.id}>
                    {index > 0 ? (
                      <span
                        aria-hidden="true"
                        className="text-[11px] text-zinc-400 dark:text-neutral-600"
                      >
                        /
                      </span>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => scrollToSection(link.id)}
                      className={`shrink-0 cursor-pointer whitespace-nowrap border-b-[1.5px] pb-1 font-sans text-[10.5px] uppercase tracking-[0.16em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93] ${
                        active
                          ? "border-[#027559] font-semibold text-zinc-950 dark:border-[#03bf93] dark:text-white"
                          : "border-transparent font-medium text-zinc-500 hover:text-zinc-950 dark:text-neutral-400 dark:hover:text-white"
                      }`}
                    >
                      {link.label}
                    </button>
                  </Fragment>
                );
              })}
            </div>

            <div
              className={`flex shrink-0 items-center gap-4 transition-opacity duration-200 motion-reduce:transition-none ${
                isNavStuck ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <span className="hidden max-w-[200px] truncate font-serif text-[14.5px] font-medium tracking-[-0.01em] text-zinc-800 xl:inline dark:text-zinc-200">
                {product.name}.
              </span>
              <button
                type="button"
                tabIndex={isNavStuck ? 0 : -1}
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                  document.documentElement.scrollTo({ top: 0, behavior: "smooth" });
                  document.body.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="cursor-pointer whitespace-nowrap font-sans text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-500 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93]"
              >
                Top <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">↑</span>
              </button>
            </div>

            {/* Subtle GPU-composited emerald reading-progress line along the bottom border */}
            <span
              aria-hidden="true"
              style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }}
              className={`pointer-events-none absolute inset-x-0 -bottom-px h-[1.5px] origin-left bg-[#027559] transition-opacity duration-200 motion-reduce:transition-none dark:bg-[#03bf93] ${
                isNavStuck ? "opacity-100" : "opacity-0"
              }`}
            />
          </nav>

          {/* Product gallery. */}
          <section
            id="gallery"
            aria-labelledby="pdp-gallery-heading"
            className="scroll-mt-44 border-b border-[#DEDCD5] py-10 dark:border-[#1f1f1f] sm:py-12"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="pdp-gallery-heading"
                className="font-serif text-[clamp(2.1rem,3.2vw,2.85rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white"
              >
                Product gallery.
              </h2>
              <span className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#027559] tabular-nums dark:text-[#03bf93]">
                {String(galleryImages.length).padStart(2, "0")}{" "}
                {galleryImages.length === 1 ? "Photo" : "Photos"}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {galleryImages.map((img, idx) => (
                <button
                  key={img.src}
                  ref={(el) => {
                    thumbRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => openLightbox(idx)}
                  aria-label={`View ${img.caption} fullscreen`}
                  className={`group relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden text-left transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93] ${
                    lightboxIndex === idx ? "opacity-0" : "opacity-100"
                  } ${
                    img.isCutout
                      ? "bg-[#eceae3] dark:bg-zinc-900"
                      : "bg-zinc-200 dark:bg-zinc-900"
                  }`}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    unoptimized
                    sizes="(max-width: 639px) 46vw, (max-width: 1023px) 30vw, 21vw"
                    className={
                      img.isCutout
                        ? "object-contain object-bottom p-2 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] motion-reduce:transition-none"
                        : "object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] motion-reduce:transition-none"
                    }
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-2.5 pb-2 pt-8 font-sans text-[10px] font-medium uppercase tracking-[0.12em] !text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:text-[10.5px]"
                  >
                    {img.caption}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* The material. */}
          <section
            id="details"
            aria-labelledby="pdp-material-heading"
            className="scroll-mt-44 border-b border-[#DEDCD5] py-10 dark:border-[#1f1f1f] sm:py-12"
          >
            <h2
              id="pdp-material-heading"
              className="font-serif text-[clamp(2.1rem,3.2vw,2.85rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white"
            >
              The material.
            </h2>

            <div className="mt-6 grid gap-6 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] sm:items-start lg:gap-8">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900">
                <Image
                  src={materialImage}
                  alt={`${product.name} material texture close-up`}
                  fill
                  unoptimized
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 60vw, 42vw"
                  className="object-cover"
                />
              </div>

              <ul className="space-y-3 text-[13.5px] leading-snug text-zinc-700 dark:text-zinc-300">
                {materialPoints.map((point, idx) => (
                  <li
                    key={point}
                    className={`flex items-start gap-2.5 ${idx === 0 ? "font-medium text-zinc-950 dark:text-white" : ""}`}
                  >
                    <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
                      ―
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* The construction. */}
          <section
            id="craft"
            aria-labelledby="pdp-construction-heading"
            className="scroll-mt-44 border-b border-[#DEDCD5] py-10 dark:border-[#1f1f1f] sm:py-12"
          >
            <h2
              id="pdp-construction-heading"
              className="font-serif text-[clamp(2.1rem,3.2vw,2.85rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white"
            >
              The construction.
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:gap-6">
              <figure>
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-900">
                  <Image
                    src={craftLeftImage}
                    alt={`${product.name} construction detail`}
                    fill
                    unoptimized
                    sizes="(max-width: 639px) 100vw, 32vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-2.5 text-xs text-zinc-700 dark:text-neutral-400">
                  {craftLeftCaption}
                </figcaption>
              </figure>

              <figure>
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-900">
                  <Image
                    src={craftRightImage}
                    alt={`${product.name} stitching and finish detail`}
                    fill
                    unoptimized
                    sizes="(max-width: 639px) 100vw, 32vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-2.5 text-xs text-zinc-700 dark:text-neutral-400">
                  {craftRightCaption}
                </figcaption>
              </figure>
            </div>
          </section>

          {/* The fit. */}
          <section
            id="fit"
            aria-labelledby="pdp-fit-heading"
            className="scroll-mt-44 border-b border-[#DEDCD5] py-10 dark:border-[#1f1f1f] sm:py-12"
          >
            <h2
              id="pdp-fit-heading"
              className="font-serif text-[clamp(2.1rem,3.2vw,2.85rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white"
            >
              The fit.
            </h2>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5">
              <div className="relative aspect-[4/4.5] w-full overflow-hidden bg-zinc-200 dark:bg-[#141414]">
                <Image
                  src={product.image}
                  alt={product.imageAlt}
                  fill
                  unoptimized
                  sizes="(max-width: 639px) 46vw, 32vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="relative aspect-[4/4.5] w-full overflow-hidden bg-zinc-200 dark:bg-[#141414]">
                <Image
                  src={fitSecondImage}
                  alt={hasAlternateFitImage ? `${product.name} alternate view` : `${product.name} fit detail view`}
                  fill
                  unoptimized
                  sizes="(max-width: 639px) 46vw, 32vw"
                  className={
                    hasAlternateFitImage
                      ? "object-cover object-top"
                      : "scale-[1.22] object-cover object-center"
                  }
                />
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-baseline justify-between gap-3">
              <p className="text-xs leading-relaxed text-zinc-700 dark:text-neutral-400">
                {product.fit ?? "Signature relaxed streetwear silhouette."}
                {product.modelStats ? ` ${product.modelStats}` : ""}
              </p>
              <SerifLink href="/size-guide/">Size guide</SerifLink>
            </div>
          </section>

          {/* Care & delivery. */}
          <section
            id="care"
            aria-labelledby="pdp-care-heading"
            className="scroll-mt-44 border-b border-[#DEDCD5] py-10 dark:border-[#1f1f1f] sm:py-12"
          >
            <h2
              id="pdp-care-heading"
              className="font-serif text-[clamp(2.1rem,3.2vw,2.85rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white"
            >
              Care &amp; delivery.
            </h2>

            <div className="mt-4 border-t border-[#DEDCD5] dark:border-[#1f1f1f]">
              <div className="lg:hidden">
                <EditorialAccordion
                  title="Product details"
                  open={detailsOpen}
                  onToggle={() => setDetailsOpen((prev) => !prev)}
                >
                  {product.description ? <p className="mb-3">{product.description}</p> : null}
                  {product.specs?.length ? (
                    <ul className="space-y-1.5">
                      {product.specs.map((spec) => (
                        <li key={spec} className="flex items-start gap-2">
                          <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
                            ―
                          </span>
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </EditorialAccordion>
              </div>

              <EditorialAccordion
                title="Care instructions"
                open={careOpen === "care"}
                onToggle={() => setCareOpen((prev) => (prev === "care" ? null : "care"))}
              >
                {product.care?.length ? (
                  <ul className="space-y-1.5">
                    {product.care.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
                          ―
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Follow interior garment care label instructions for longevity.</p>
                )}
              </EditorialAccordion>

              <EditorialAccordion
                title="Shipping information"
                open={careOpen === "shipping"}
                onToggle={() => setCareOpen((prev) => (prev === "shipping" ? null : "shipping"))}
              >
                <p>
                  Dhaka delivery within 24–48 hours ({formatCurrencyPrice(100, currency)} flat).
                  Nationwide courier across Bangladesh within 2–4 business days (
                  {formatCurrencyPrice(150, currency)} flat). Free delivery on orders over{" "}
                  {formatCurrencyPrice(FREE_DELIVERY_THRESHOLD_BDT, currency)}. Cash on Delivery,
                  bKash, and cards accepted.
                </p>
              </EditorialAccordion>

              <EditorialAccordion
                title="Exchange policy"
                open={careOpen === "exchange"}
                onToggle={() => setCareOpen((prev) => (prev === "exchange" ? null : "exchange"))}
              >
                <p>
                  7-day doorstep size exchange on unworn pieces with original hangtags attached.
                  Delivered inside our matte black rigid box with edition card.
                </p>
              </EditorialAccordion>
            </div>
          </section>

          {/* Reviews. */}
          <section
            id="reviews"
            aria-labelledby="pdp-reviews-heading"
            className="scroll-mt-44 pt-10 sm:pt-12"
          >
            <h2
              id="pdp-reviews-heading"
              className="font-serif text-[clamp(2.1rem,3.2vw,2.85rem)] font-semibold leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white"
            >
              Reviews.
            </h2>

            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3">
              <p className="text-xs text-zinc-600 dark:text-neutral-400">
                {reviewSubmitted
                  ? "Thank you — preview note received (reviews are not stored on a server yet)."
                  : "No reviews yet"}
              </p>
              {!reviewSubmitted ? (
                <SerifLink onClick={() => setReviewFormOpen((prev) => !prev)}>
                  {reviewFormOpen ? "Cancel" : "Write a review"}
                </SerifLink>
              ) : null}
            </div>

            {reviewFormOpen ? (
              <form
                onSubmit={handleReviewSubmit}
                className="mt-5 space-y-4 border-t border-[#DEDCD5] pt-5 dark:border-[#1f1f1f]"
              >
                <div className="flex items-center gap-2">
                  <span className="font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-zinc-500 dark:text-neutral-400">
                    Rating
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`${star} star${star === 1 ? "" : "s"}`}
                        aria-pressed={reviewRating === star}
                        onClick={() => setReviewRating(star)}
                        className={`cursor-pointer px-1 text-base leading-none transition-colors ${
                          star <= reviewRating
                            ? "text-[#027559] dark:text-[#03bf93]"
                            : "text-zinc-300 dark:text-neutral-700"
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                <input
                  type="text"
                  required
                  value={reviewName}
                  onChange={(event) => setReviewName(event.target.value)}
                  placeholder="Your name"
                  className="w-full !rounded-none !border-x-0 !border-t-0 border-b border-zinc-300 !bg-transparent px-0 py-2 text-xs text-zinc-950 placeholder:text-zinc-400 focus:border-[#027559] focus:outline-none dark:border-[#2c2c2c] dark:text-white dark:placeholder:text-neutral-600 dark:focus:border-[#03bf93]"
                />

                <textarea
                  required
                  rows={3}
                  value={reviewText}
                  onChange={(event) => setReviewText(event.target.value)}
                  placeholder="Share your thoughts on fit and fabric..."
                  className="w-full resize-none !rounded-none !border-x-0 !border-t-0 border-b border-zinc-300 !bg-transparent px-0 py-2 text-xs text-zinc-950 placeholder:text-zinc-400 focus:border-[#027559] focus:outline-none dark:border-[#2c2c2c] dark:text-white dark:placeholder:text-neutral-600 dark:focus:border-[#03bf93]"
                />

                <button
                  type="submit"
                  className="cursor-pointer rounded-none bg-zinc-950 px-6 py-2.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-[#080808] dark:hover:bg-zinc-200"
                >
                  Submit Preview Note
                </button>
              </form>
            ) : null}

            <div className="mt-10 border-t border-[#DEDCD5] pt-6 dark:border-[#1f1f1f]">
              <Link
                href="/shop/"
                className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-700 transition-colors hover:text-[#027559] dark:text-neutral-300 dark:hover:text-[#03bf93]"
              >
                <span aria-hidden="true" className="text-[#027559] dark:text-[#03bf93]">
                  ←
                </span>
                <span>Back to Shop</span>
              </Link>
            </div>
          </section>
        </div>
        </div>

          {/* Floating Frosted Dark Purchase Sheet (Mobile & Tablet, sits above MobileBottomNav) */}
          <div
            role="region"
            aria-label="Quick purchase options"
            className="fixed inset-x-3 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+72px)] z-30 mx-auto max-w-md rounded-[22px] border border-white/15 bg-black/75 p-4 text-white shadow-[0_18px_45px_rgba(0,0,0,0.45)] backdrop-blur-2xl dark:border-white/20 dark:bg-[#141414]/82 sm:p-5 lg:hidden"
          >
            {/* Row 1: Price + vertical divider + Swatches */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 flex-wrap items-baseline gap-2">
                <p className="font-serif text-[clamp(1.7rem,7vw,2.1rem)] font-medium leading-none tracking-[-0.015em] !text-white lining-nums tabular-nums">
                  {product.comingSoon ? (
                    "Coming soon"
                  ) : (
                    (() => {
                      const { symbol, amount } = splitFormattedPrice(
                        formatCurrencyPrice(product.price ?? 0, currency),
                      );
                      return (
                        <>
                          {symbol ? (
                            <span className="mr-[2px] align-[0.01em] font-sans text-[0.78em] font-medium !text-white">
                              {symbol}
                            </span>
                          ) : null}
                          <span>{amount}</span>
                        </>
                      );
                    })()
                  )}
                </p>
                {!product.comingSoon && product.originalPrice && discountPercent ? (
                  <span className="font-sans text-[11px] !text-white/55 line-through lining-nums tabular-nums">
                    {formatCurrencyPrice(product.originalPrice, currency)}
                  </span>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span aria-hidden="true" className="h-7 w-px bg-white/25" />
                <div className="flex items-center gap-2">
                  {COLOR_OPTIONS.map((option) => {
                    const isOverrideActive = selectedColor === option.id;
                    const activeRing =
                      hasDualCutout && !colorOverride
                        ? option.id === "black"
                          ? "border-[1.5px] border-[#03bf93] dark:border-white/25"
                          : "border border-white/30 dark:border-[1.5px] dark:border-[#03bf93]"
                        : isOverrideActive
                          ? "border-[1.5px] border-[#03bf93]"
                          : "border border-white/30";
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-label={`Select color ${option.label}`}
                        aria-pressed={colorOverride ? isOverrideActive : option.id === "black"}
                        onClick={() => {
                          setSelectedColor(option.id);
                          setColorOverride(true);
                        }}
                        className={`inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-none p-[2px] transition-colors ${activeRing}`}
                      >
                        <span
                          style={{ backgroundColor: option.hex }}
                          className="block h-full w-full border border-white/20"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Row 2: Size guide + vertical divider + sizes */}
            {!product.comingSoon ? (
              <div className="mt-3.5 flex items-center gap-3">
                <Link
                  href="/size-guide/"
                  className="shrink-0 border-b border-[#03bf93] pb-[1px] font-serif text-[13.5px] italic font-medium leading-tight !text-white transition-colors hover:!text-[#03bf93]"
                >
                  Size guide
                </Link>
                <span aria-hidden="true" className="h-4 w-px shrink-0 bg-white/25" />
                <div
                  className={`flex min-w-0 flex-1 items-center ${
                    sizeOptions.length > 1 ? "justify-between gap-1" : "justify-start"
                  }`}
                >
                  {sizeOptions.map((item) => {
                    const active = selectedSize === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedSize(item)}
                        className={`min-h-7 cursor-pointer whitespace-nowrap border-b-2 px-1 pb-0.5 font-sans text-[11px] uppercase tracking-[0.04em] transition-colors sm:text-[12px] ${
                          active
                            ? "border-[#03bf93] font-semibold !text-white"
                            : "border-transparent font-normal !text-white/75 hover:!text-white"
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="mt-3 font-sans text-[11px] !text-white/70">
                Drop 01 preview — not yet open for orders.
              </p>
            )}

            {/* Row 3: Add to Bag + Wishlist Heart */}
            <div className="mt-3.5 flex items-stretch gap-2.5">
              <button
                type="button"
                disabled={product.comingSoon}
                onClick={() => {
                  addToCart(product, selectedSize);
                  setJustAdded(true);
                }}
                className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-sm !bg-white px-4 font-sans text-[11.5px] font-semibold uppercase tracking-[0.18em] !text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 sm:h-12"
              >
                {product.comingSoon ? "Coming Soon" : justAdded ? "Added ✓" : "Add to Bag"}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-pressed={isSaved}
                aria-label={`${isSaved ? "Remove" : "Save"} ${product.name} ${isSaved ? "from" : "to"} wishlist`}
                className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm border transition-colors sm:h-12 sm:w-12 ${
                  isSaved
                    ? "border-[#03bf93] bg-[#03bf93]/20 !text-[#03bf93]"
                    : "border-white/45 bg-transparent !text-white hover:border-white"
                }`}
              >
                <StoreIcon name="heart" size={19} className={isSaved ? "fill-current" : ""} />
              </button>
            </div>

            {/* Row 4: Section Jump Nav (matches desktop active emerald underline style) */}
            <nav
              aria-label="Product sections"
              className="mt-3.5 flex items-center justify-between border-t border-white/10 pt-3"
            >
              {SECTION_LINKS.map((link, index) => {
                const active = activeSection === link.id;
                return (
                  <Fragment key={link.id}>
                    {index > 0 ? (
                      <span aria-hidden="true" className="text-[9.5px] !text-white/35">
                        /
                      </span>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => scrollToSection(link.id)}
                      className={`relative cursor-pointer whitespace-nowrap pb-1 font-sans text-[8.5px] font-semibold uppercase tracking-[0.08em] transition-colors sm:text-[10px] sm:tracking-[0.12em] ${
                        active ? "!text-[#03bf93]" : "!text-white/75 hover:!text-white"
                      }`}
                    >
                      {link.label}
                      {active ? (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-[1.5px] rounded-full !bg-[#03bf93]"
                        />
                      ) : null}
                    </button>
                  </Fragment>
                );
              })}
            </nav>
          </div>

          <aside
            aria-label="Purchase options"
            className="hidden lg:block"
          >
            <div className="scrollbar-hide sticky top-[72px] flex max-h-[calc(100dvh-72px)] min-h-[calc(100dvh-72px)] flex-col overflow-y-auto pb-8 pt-16">
              <div className="my-auto w-full">{renderBuyBox()}</div>
            </div>
          </aside>
      </div>

      {/* Fullscreen Product Gallery Lightbox (shared-element FLIP morph from clicked tile) */}
      {lightboxIndex !== null && galleryImages[lightboxIndex] ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} image gallery`}
          onClick={closeLightbox}
          className={`fixed inset-0 z-[90] flex flex-col bg-black/92 p-4 backdrop-blur-md transition-opacity sm:p-6 ${
            lightboxClosing ? "duration-300 opacity-0" : "pdp-lightbox-enter"
          }`}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className={`flex shrink-0 items-center justify-between gap-4 pb-3 transition-opacity duration-200 ${
              lightboxClosing ? "opacity-0" : "opacity-100"
            }`}
          >
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] !text-white/85 tabular-nums">
              {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
              {String(galleryImages.length).padStart(2, "0")} —{" "}
              <span className="!text-white">{galleryImages[lightboxIndex].caption}</span>
            </p>
            <button
              type="button"
              aria-label="Close gallery"
              onClick={closeLightbox}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 !text-white transition-colors hover:border-white hover:!bg-white hover:!text-black"
            >
              <StoreIcon name="close" size={18} />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center">
            <button
              type="button"
              aria-label="Previous image"
              onClick={(event) => {
                event.stopPropagation();
                stepLightbox(-1);
              }}
              className={`absolute left-0 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/50 text-lg !text-white backdrop-blur-sm transition-[opacity,background-color,border-color,color] duration-200 hover:border-white hover:!bg-white hover:!text-black sm:left-2 ${
                lightboxClosing ? "opacity-0" : "opacity-100"
              }`}
            >
              ←
            </button>

            <div
              ref={lightboxFrameRef}
              onClick={(event) => event.stopPropagation()}
              className="relative aspect-[4/5] w-[min(92vw,768px,calc((100dvh-112px)*0.8))] overflow-hidden will-change-transform"
            >
              <div
                key={`${lightboxIndex}-${lightboxDirection}`}
                className={`relative h-full w-full ${
                  galleryImages[lightboxIndex].isCutout
                    ? "bg-[#eceae3] dark:bg-zinc-900"
                    : "bg-zinc-900"
                } ${
                  !lightboxClosing && lightboxDirection === "next"
                    ? "pdp-lightbox-img-next"
                    : !lightboxClosing && lightboxDirection === "prev"
                      ? "pdp-lightbox-img-prev"
                      : ""
                }`}
              >
                <Image
                  src={galleryImages[lightboxIndex].src}
                  alt={galleryImages[lightboxIndex].alt}
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 92vw, 768px"
                  className={
                    galleryImages[lightboxIndex].isCutout
                      ? "object-contain object-bottom p-3"
                      : "object-cover object-top"
                  }
                />
              </div>
            </div>

            <button
              type="button"
              aria-label="Next image"
              onClick={(event) => {
                event.stopPropagation();
                stepLightbox(1);
              }}
              className={`absolute right-0 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/50 text-lg !text-white backdrop-blur-sm transition-[opacity,background-color,border-color,color] duration-200 hover:border-white hover:!bg-white hover:!text-black sm:right-2 ${
                lightboxClosing ? "opacity-0" : "opacity-100"
              }`}
            >
              →
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
