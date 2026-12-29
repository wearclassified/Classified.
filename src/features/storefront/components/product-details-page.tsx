"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { formatCurrencyPrice, useCurrency } from "../currency";
import { getDiscountPercent, type StoreProduct } from "../data/catalog";
import { directoryCategories } from "../data/category-directory";
import { useStorefrontWishlist } from "../hooks/use-storefront-wishlist";
import { SizeGuideModal } from "./size-guide-modal";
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
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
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
  const [dockRect, setDockRect] = useState<{
    top: number;
    left: number;
    width: number;
    isDesktop: boolean;
  }>({
    top: 72,
    left: 0,
    width: 0,
    isDesktop: true,
  });
  const [isNavDocked, setIsNavDocked] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const closeTimerRef = useRef<number | null>(null);
  const sectionNavRef = useRef<HTMLElement | null>(null);
  const mobileCardRef = useRef<HTMLDivElement | null>(null);
  const backToShopRef = useRef<HTMLDivElement | null>(null);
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

    const findVisibleHeader = () =>
      Array.from(document.querySelectorAll<HTMLElement>("header.store-header")).find(
        (el) => el.getBoundingClientRect().height > 0,
      ) ?? null;

    const updateActiveSection = () => {
      rafId = 0;

      const galleryEl = document.getElementById("gallery");
      const reviewsEl = document.getElementById("reviews");
      const isDesktop = window.innerWidth >= 1024;

      // Measure the live visible header bottom (mobile 56px / desktop 72px, plus announcement bar)
      // and the unified in-flow nav slot so the fixed section bar locks directly below "Classified."
      // across all viewports.
      const headerEl = findVisibleHeader();
      const headerBottom = headerEl
        ? Math.max(0, Math.round(headerEl.getBoundingClientRect().bottom))
        : isDesktop
          ? 72
          : 56;
      const navEl = sectionNavRef.current;
      if (navEl) {
        const navRect = navEl.getBoundingClientRect();
        const pastNav = navRect.top <= headerBottom;
        const beforeFooter = reviewsEl
          ? reviewsEl.getBoundingClientRect().bottom > headerBottom + 80
          : true;
        const nextDocked = pastNav && beforeFooter && navRect.width > 0;
        setDockRect((prev) => {
          const nextLeft = isDesktop ? Math.round(navRect.left) : 0;
          const nextWidth = isDesktop ? Math.round(navRect.width) : window.innerWidth;
          if (
            prev.top === headerBottom &&
            prev.left === nextLeft &&
            prev.width === nextWidth &&
            prev.isDesktop === isDesktop
          ) {
            return prev;
          }
          return { top: headerBottom, left: nextLeft, width: nextWidth, isDesktop };
        });
        setIsNavDocked(nextDocked);
      } else {
        setIsNavDocked(false);
      }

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
        !isDesktop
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

    const headerEl = findVisibleHeader();
    const stickyShellEl = headerEl?.closest<HTMLElement>(".sticky");
    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => onScrollOrResize()) : null;
    if (resizeObserver) {
      if (stickyShellEl) resizeObserver.observe(stickyShellEl);
      else if (headerEl) resizeObserver.observe(headerEl);
      if (sectionNavRef.current) resizeObserver.observe(sectionNavRef.current);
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

  const categoryTrail = useMemo(() => {
    const dirCatId = product.directoryCategories?.[0];
    const dirSubId = product.directorySubcategories?.[0];
    const dirCat = dirCatId
      ? directoryCategories.find((cat) => cat.id === dirCatId)
      : undefined;
    const dirSub =
      dirCat && dirSubId
        ? dirCat.subcategories.find((sub) => sub.id === dirSubId)
        : undefined;

    const toTitleCase = (value: string) =>
      value
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());

    return {
      categoryName: dirCat ? toTitleCase(dirCat.name) : undefined,
      categoryHref: dirCat ? `/shop/?category=${dirCat.id}` : "/shop/",
      subcategoryName: dirSub?.name ?? product.categoryLabel,
      subcategoryHref: dirSub?.href ?? (dirCat ? `/shop/?category=${dirCat.id}` : "/shop/"),
    };
  }, [product.categoryLabel, product.directoryCategories, product.directorySubcategories]);

  const descriptionText =
    product.description ??
    product.tagline ??
    `${product.name} — engineered in Dhaka with ${specSummary.toLowerCase()}.`;

  const renderBuyBox = () => (
    <div className="flex w-full flex-col">
      {/* Breadcrumb (matches reference top context line using live directory routes) */}
      <nav
        aria-label="Product breadcrumb"
        className="flex flex-wrap items-center gap-1.5 font-sans text-[12px] font-normal text-zinc-500 dark:text-neutral-400"
      >
        <Link
          href="/shop/"
          className="transition-colors hover:text-[#027559] dark:hover:text-[#03bf93]"
        >
          Shop
        </Link>
        {categoryTrail.categoryName ? (
          <>
            <span aria-hidden="true" className="text-zinc-400 dark:text-neutral-600">
              /
            </span>
            <Link
              href={categoryTrail.categoryHref}
              className="transition-colors hover:text-[#027559] dark:hover:text-[#03bf93]"
            >
              {categoryTrail.categoryName}
            </Link>
          </>
        ) : null}
        {categoryTrail.subcategoryName ? (
          <>
            <span aria-hidden="true" className="text-zinc-400 dark:text-neutral-600">
              /
            </span>
            <Link
              href={categoryTrail.subcategoryHref}
              className="transition-colors hover:text-[#027559] dark:hover:text-[#03bf93]"
            >
              {categoryTrail.subcategoryName}
            </Link>
          </>
        ) : null}
      </nav>

      {/* Product Title */}
      <h2 className="mt-2.5 text-balance font-serif text-[clamp(1.85rem,2.4vw,2.25rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-zinc-950 dark:text-white">
        {product.name}.
      </h2>

      {/* Price Row: Strikethrough original → Primary current price → Discount pill */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
        {!product.comingSoon && product.originalPrice && discountPercent ? (
          <span className="font-sans text-[15px] font-normal text-zinc-400 line-through lining-nums tabular-nums dark:text-neutral-500">
            {formatCurrencyPrice(product.originalPrice, currency)}
          </span>
        ) : null}
        <p className="font-serif text-[clamp(2rem,2.7vw,2.4rem)] font-semibold leading-none tracking-[-0.015em] text-zinc-950 lining-nums tabular-nums dark:text-white">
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
          <span className="inline-flex items-center rounded-full !bg-black px-2.5 py-1 font-sans text-[10.5px] font-semibold tracking-[0.03em] !text-white dark:!bg-white dark:!text-black">
            {discountPercent}% Off
          </span>
        ) : null}
      </div>

      {/* Reviews Row (honest project state — links directly to #reviews) */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div
          aria-hidden="true"
          className="flex items-center gap-0.5 text-[14px] leading-none"
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              className={
                reviewSubmitted && star <= reviewRating
                  ? "text-[#027559] dark:text-[#03bf93]"
                  : "text-zinc-300 dark:text-neutral-700"
              }
            >
              ★
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setReviewFormOpen(true);
            scrollToSection("reviews");
          }}
          className="cursor-pointer font-sans text-[12px] text-zinc-600 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93]"
        >
          {reviewSubmitted ? "1 Preview note" : "No reviews yet"}
          <span className="mx-1.5 text-zinc-300 dark:text-neutral-700">·</span>
          <span className="border-b border-[#027559]/70 pb-[1px] font-medium text-zinc-900 dark:border-[#03bf93]/70 dark:text-zinc-200">
            Write a review
          </span>
        </button>
      </div>

      {/* Description (clamped with inline expand toggle) */}
      <div className="mt-5">
        <p className="font-sans text-[13px] font-semibold tracking-[0.01em] text-zinc-950 dark:text-white">
          Description
        </p>
        <p
          className={`mt-2 font-sans text-[13px] leading-[1.6] text-zinc-600 dark:text-neutral-400 ${
            descExpanded ? "" : "line-clamp-3"
          }`}
        >
          {descriptionText}
        </p>
        {descriptionText.length > 130 ? (
          <button
            type="button"
            aria-expanded={descExpanded}
            onClick={() => setDescExpanded((prev) => !prev)}
            className="mt-1 cursor-pointer border-b border-[#027559] pb-[1px] font-sans text-[12px] font-medium text-zinc-900 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:border-[#03bf93] dark:text-zinc-200 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93]"
          >
            {descExpanded ? "less" : "more"}
          </button>
        ) : null}
      </div>

      {/* Available Color (rounded-square outer frame swatches) */}
      <div className="mt-5">
        <p className="font-sans text-[13px] font-semibold tracking-[0.01em] text-zinc-950 dark:text-white">
          Available Color{" "}
          <span className="font-normal text-zinc-500 dark:text-neutral-400">
            —{" "}
            {hasDualCutout && !colorOverride ? (
              <>
                <span className="text-zinc-700 dark:hidden">Black</span>
                <span className="hidden text-zinc-200 dark:inline">Off-White</span>
              </>
            ) : (
              <span className="text-zinc-700 dark:text-zinc-200">{activeColor.label}</span>
            )}
          </span>
        </p>
        <div className="mt-2.5 flex items-center gap-2.5">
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
                className={`inline-flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-lg p-[3px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93] ${ringClass}`}
              >
                <span
                  style={{ backgroundColor: option.hex }}
                  className={`block h-full w-full rounded-[5px] ${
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

      {/* Size Selector (pill buttons matching reference) */}
      {!product.comingSoon ? (
        <div className="mt-5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-sans text-[13px] font-semibold tracking-[0.01em] text-zinc-950 dark:text-white">
              Size
            </span>
            <SerifLink onClick={() => setSizeGuideOpen(true)} className="text-[14.5px]">
              Size guide
            </SerifLink>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {sizeOptions.map((item) => {
              const active = selectedSize === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedSize(item)}
                  className={`inline-flex h-[40px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border px-3 font-sans text-[12.5px] uppercase tracking-[0.04em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93] ${
                    active
                      ? "border-black !bg-black font-semibold !text-white dark:border-white dark:!bg-white dark:!text-black"
                      : "border-zinc-200 bg-zinc-200/55 font-medium text-zinc-800 hover:border-zinc-400 hover:bg-zinc-200/90 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="mt-5 font-sans text-sm leading-relaxed text-zinc-600 dark:text-neutral-400">
          Part of the upcoming Drop 01 preview collection. Not yet open for orders.
        </p>
      )}

      {/* Add to Bag + Wishlist Row */}
      <div className="mt-6 flex items-stretch gap-2.5">
        <button
          type="button"
          disabled={product.comingSoon}
          onClick={() => {
            addToCart(product, selectedSize);
            setJustAdded(true);
          }}
          className="flex h-[50px] flex-1 cursor-pointer items-center justify-center rounded-lg !bg-black px-5 font-sans text-[12px] font-semibold uppercase tracking-[0.18em] !text-white transition-colors hover:!bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F5F2] dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200 dark:focus-visible:ring-[#03bf93] dark:focus-visible:ring-offset-black"
        >
          {product.comingSoon ? "Coming Soon" : justAdded ? "Added ✓" : "Add to Bag"}
        </button>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={isSaved}
          aria-label={`${isSaved ? "Remove" : "Save"} ${product.name} ${isSaved ? "from" : "to"} wishlist`}
          className={`inline-flex h-[50px] w-[50px] shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93] ${
            isSaved
              ? "border-[#027559] bg-[#027559]/10 text-[#027559] dark:border-[#03bf93] dark:bg-[#03bf93]/15 dark:text-[#03bf93]"
              : "border-zinc-900 bg-transparent text-zinc-950 hover:bg-zinc-950/5 dark:border-white/60 dark:text-white dark:hover:border-white"
          }`}
        >
          <StoreIcon name="heart" size={20} className={isSaved ? "fill-current" : ""} />
        </button>
      </div>

      {/* Specs & details accordion */}
      {product.specs?.length ? (
        <div className="mt-5">
          <EditorialAccordion
            title="Product details"
            open={detailsOpen}
            onToggle={() => setDetailsOpen((prev) => !prev)}
          >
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
          </EditorialAccordion>
        </div>
      ) : null}
    </div>
  );

  const renderSectionTabButtons = (interactive: boolean) => (
    <div className="scrollbar-hide flex w-full min-w-0 items-center justify-between gap-1.5 overflow-x-auto lg:w-auto lg:justify-start lg:gap-5">
      {SECTION_LINKS.map((link, index) => {
        const active = activeSection === link.id;
        return (
          <Fragment key={link.id}>
            {index > 0 ? (
              <span
                aria-hidden="true"
                className="text-[10px] text-zinc-400 dark:text-neutral-600 lg:text-[11px]"
              >
                /
              </span>
            ) : null}
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => scrollToSection(link.id)}
              className={`shrink-0 cursor-pointer whitespace-nowrap border-b-[1.5px] pb-1 font-sans text-[9.5px] uppercase tracking-[0.11em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] sm:text-[10px] sm:tracking-[0.14em] lg:text-[10.5px] lg:tracking-[0.16em] dark:focus-visible:ring-[#03bf93] ${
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
  );

  return (
    <div className="bg-[#F6F5F2] text-zinc-950 transition-colors dark:bg-[#080808] dark:text-[#f5f5f5]">
      {/* Full-width frosted header backdrop once docked so cropped text/imagery never peeks behind pills */}
      <div
        aria-hidden="true"
        style={{ height: `${dockRect.top}px` }}
        className={`pointer-events-none fixed inset-x-0 top-0 z-[24] bg-[#F6F5F2]/95 backdrop-blur-md transition-opacity duration-150 motion-reduce:transition-none dark:bg-[#070707]/95 ${
          isNavDocked ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Unified Fixed Section Jump Bar (locks beneath "Classified." on mobile, tablet & desktop) */}
      {isNavDocked && dockRect.width > 0 ? (
        <nav
          aria-label="Product sections"
          style={
            dockRect.isDesktop
              ? {
                  top: `${dockRect.top}px`,
                  left: `${dockRect.left}px`,
                  width: `${dockRect.width}px`,
                }
              : {
                  top: `${dockRect.top}px`,
                  left: 0,
                  width: "100%",
                }
          }
          className="fixed z-[25] flex items-center justify-between gap-6 border-b border-[#DEDCD5] bg-[#F6F5F2]/95 px-4 py-3 shadow-[0_10px_24px_-18px_rgba(0,0,0,0.28)] backdrop-blur-md sm:px-8 lg:px-0 lg:py-3.5 dark:border-[#242424] dark:bg-[#070707]/95 dark:shadow-[0_10px_24px_-16px_rgba(0,0,0,0.85)]"
        >
          {renderSectionTabButtons(true)}

          <div className="hidden shrink-0 items-center gap-4 lg:flex">
            <span className="hidden max-w-[200px] truncate font-serif text-[14.5px] font-medium tracking-[-0.01em] text-zinc-800 xl:inline dark:text-zinc-200">
              {product.name}.
            </span>
            <button
              type="button"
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

          <span
            aria-hidden="true"
            style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }}
            className="pointer-events-none absolute inset-x-0 -bottom-px h-[1.5px] origin-left bg-[#027559] dark:bg-[#03bf93]"
          />
        </nav>
      ) : null}

      <div className="w-full lg:grid lg:grid-cols-[minmax(0,1fr)_clamp(330px,26vw,410px)] lg:gap-10 lg:px-8 xl:gap-14 xl:px-16">
        {/* LEFT COLUMN: Seamless Hero (Title + Portrait) + Narrative Sections */}
        <div className="min-w-0">
          <section
            aria-label={product.name}
            className="flex flex-col lg:grid lg:min-h-[calc(100dvh-72px)] lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-6 xl:gap-10"
          >
            {/* Mobile & Tablet Breadcrumb (top context line matching reference) */}
            <nav
              aria-label="Product breadcrumb"
              className={`flex flex-wrap items-center gap-1.5 px-4 pb-2 pt-3 font-sans text-[12px] font-normal text-zinc-500 dark:text-neutral-400 sm:px-8 lg:hidden ${
                hasDualCutout ? "bg-[#eceae3] dark:bg-[#141414]" : "bg-transparent"
              }`}
            >
              <Link
                href="/shop/"
                className="transition-colors hover:text-[#027559] dark:hover:text-[#03bf93]"
              >
                Shop
              </Link>
              {categoryTrail.categoryName ? (
                <>
                  <span aria-hidden="true" className="text-zinc-400 dark:text-neutral-600">
                    /
                  </span>
                  <Link
                    href={categoryTrail.categoryHref}
                    className="transition-colors hover:text-[#027559] dark:hover:text-[#03bf93]"
                  >
                    {categoryTrail.categoryName}
                  </Link>
                </>
              ) : null}
              {categoryTrail.subcategoryName ? (
                <>
                  <span aria-hidden="true" className="text-zinc-400 dark:text-neutral-600">
                    /
                  </span>
                  <Link
                    href={categoryTrail.subcategoryHref}
                    className="transition-colors hover:text-[#027559] dark:hover:text-[#03bf93]"
                  >
                    {categoryTrail.subcategoryName}
                  </Link>
                </>
              ) : null}
            </nav>

            {/* Desktop Left Editorial Serif Title */}
            <div className="relative z-10 hidden flex-col justify-center lg:order-1 lg:flex lg:py-10">
              <div>
                <h1 className="text-balance font-serif text-[clamp(2.85rem,6.1vw,5.8rem)] font-medium leading-[0.92] tracking-[-0.03em] text-zinc-950 dark:text-white">
                  {product.name}.
                </h1>
                <p className="mt-4 font-sans text-[20px] font-normal leading-snug tracking-[-0.01em] text-zinc-900 xl:text-[21px] dark:text-zinc-200">
                  {product.categoryLabel ?? product.tagline ?? "Classified. Essential"}
                </p>
                <p className="mt-3.5 font-sans text-[12.5px] font-normal tracking-[0.06em] text-zinc-600 xl:text-[13px] dark:text-neutral-400">
                  {specSummary}
                </p>
              </div>
            </div>

            {/* Center / Right Portrait (full-bleed stacked on mobile, centered portrait on desktop) */}
            <div
              className={`flex min-w-0 flex-1 items-end justify-center lg:order-2 lg:pt-2 ${
                hasDualCutout ? "bg-[#eceae3] dark:bg-[#141414] lg:bg-transparent lg:dark:bg-transparent" : ""
              }`}
            >
              {hasDualCutout ? (
                <div className="relative aspect-[4/4.25] w-full max-w-[440px] bg-transparent lg:aspect-[4/5] lg:max-h-[calc(100dvh-80px)] lg:max-w-[min(100%,calc((100dvh-80px)*0.82))]">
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
                      sizes="(max-width: 1023px) 100vw, 44vw"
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
                        sizes="(max-width: 1023px) 100vw, 44vw"
                        className="object-contain object-bottom dark:hidden"
                      />
                      <Image
                        src={product.heroImageDark!}
                        alt={product.imageAlt}
                        fill
                        priority
                        unoptimized
                        sizes="(max-width: 1023px) 100vw, 44vw"
                        className="hidden object-contain object-bottom dark:block"
                      />
                    </>
                  )}
                </div>
              ) : (
                <div className="relative aspect-[4/4.25] w-full overflow-hidden bg-zinc-200 dark:bg-zinc-900 sm:aspect-[4/4] lg:aspect-[4/5] lg:max-h-[calc(100dvh-80px)] lg:max-w-[min(100%,calc((100dvh-80px)*0.8))]">
                  <Image
                    src={product.image}
                    alt={product.imageAlt}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1023px) 100vw, 44vw"
                    className="object-cover object-top"
                  />
                </div>
              )}
            </div>
          </section>

          {/* BELOW-THE-FOLD: Editorial Narrative (starts right below mobile hero) */}
          <div
            className={`px-4 pt-5 sm:px-8 lg:border-t lg:border-[#DEDCD5] lg:px-0 lg:pb-24 lg:pt-10 dark:lg:border-[#1f1f1f] ${
              detailsOpen ? "pb-[440px]" : "pb-[340px]"
            }`}
          >
          {/* Mobile & Tablet Title, Reviews & Description (exact rhythm of reference) */}
          <div className="border-b border-[#DEDCD5] pb-6 dark:border-[#1f1f1f] lg:hidden">
            <h1 className="text-balance font-serif text-[clamp(2rem,8.4vw,2.65rem)] font-medium leading-[1.02] tracking-[-0.025em] text-zinc-950 dark:text-white">
              {product.name}.
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <div
                aria-hidden="true"
                className="flex items-center gap-0.5 text-[14px] leading-none"
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={
                      reviewSubmitted && star <= reviewRating
                        ? "text-[#027559] dark:text-[#03bf93]"
                        : "text-zinc-300 dark:text-neutral-700"
                    }
                  >
                    ★
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setReviewFormOpen(true);
                  scrollToSection("reviews");
                }}
                className="cursor-pointer font-sans text-[12.5px] text-zinc-600 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:text-neutral-400 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93]"
              >
                {reviewSubmitted ? "1 Preview note" : "No reviews yet"}
                <span className="mx-1.5 text-zinc-300 dark:text-neutral-700">·</span>
                <span className="border-b-[1.5px] border-[#027559] pb-[1px] font-medium text-zinc-950 dark:border-[#03bf93] dark:text-zinc-100">
                  Write a review
                </span>
              </button>
            </div>

            <div className="mt-4">
              <p className="font-sans text-[13px] font-semibold tracking-[0.01em] text-zinc-950 dark:text-white">
                Description
              </p>
              <p
                className={`mt-1.5 font-sans text-[13.5px] leading-[1.58] text-zinc-600 dark:text-neutral-400 ${
                  descExpanded ? "" : "line-clamp-3"
                }`}
              >
                {descriptionText}
              </p>
              {descriptionText.length > 130 ? (
                <button
                  type="button"
                  aria-expanded={descExpanded}
                  onClick={() => setDescExpanded((prev) => !prev)}
                  className="mt-1 cursor-pointer border-b-[1.5px] border-[#027559] pb-[1px] font-sans text-[12.5px] font-medium text-zinc-950 transition-colors hover:text-[#027559] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:border-[#03bf93] dark:text-zinc-100 dark:hover:text-[#03bf93] dark:focus-visible:ring-[#03bf93]"
                >
                  {descExpanded ? "less" : "more"}
                </button>
              ) : null}
            </div>
          </div>

          {/* Unified In-Flow Section Jump Bar (hands off seamlessly to fixed bar across all viewports) */}
          <nav
            ref={sectionNavRef}
            aria-label={isNavDocked ? undefined : "Product sections"}
            aria-hidden={isNavDocked}
            className={`flex items-center justify-between gap-6 border-b border-[#DEDCD5] bg-transparent py-3 dark:border-[#1f1f1f] lg:py-3.5 ${
              isNavDocked ? "pointer-events-none opacity-0" : "opacity-100"
            }`}
          >
            {renderSectionTabButtons(!isNavDocked)}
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
              <SerifLink onClick={() => setSizeGuideOpen(true)}>Size guide</SerifLink>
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

            <div
              ref={backToShopRef}
              className="mt-10 border-t border-[#DEDCD5] pt-6 dark:border-[#1f1f1f]"
            >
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

          {/* Floating Dark Frosted Purchase Card (Mobile & Tablet, sits above MobileBottomNav) */}
          <div
            ref={mobileCardRef}
            role="region"
            aria-label="Quick purchase options"
            className="fixed inset-x-3 bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+72px)] z-30 mx-auto max-w-md rounded-[24px] border border-white/15 bg-black/84 px-4 pb-3 pt-4 !text-white shadow-[0_18px_45px_rgba(0,0,0,0.45)] backdrop-blur-2xl dark:border-white/18 dark:bg-[#141414]/88 dark:shadow-[0_18px_45px_rgba(0,0,0,0.6)] sm:px-5 sm:pt-5 lg:hidden"
          >
            {/* Row 1: Strikethrough → Primary Price + Discount Pill | Swatches + Color Label */}
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                {!product.comingSoon && product.originalPrice && discountPercent ? (
                  <span className="font-sans text-[12px] font-normal !text-white/50 line-through lining-nums tabular-nums">
                    {formatCurrencyPrice(product.originalPrice, currency)}
                  </span>
                ) : null}
                <p className="font-serif text-[clamp(1.65rem,6.8vw,2rem)] font-semibold leading-none tracking-[-0.015em] !text-white lining-nums tabular-nums">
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
                  <span className="inline-flex items-center rounded-full !bg-white px-2.5 py-0.5 font-sans text-[10px] font-semibold tracking-[0.03em] !text-black">
                    {discountPercent}% Off
                  </span>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <div className="flex items-center gap-1.5">
                  {COLOR_OPTIONS.map((option) => {
                    const isOverrideActive = selectedColor === option.id;
                    const activeRing =
                      hasDualCutout && !colorOverride
                        ? option.id === "black"
                          ? "border-[1.5px] border-[#03bf93] dark:border-white/25"
                          : "border border-white/25 dark:border-[1.5px] dark:border-[#03bf93]"
                        : isOverrideActive
                          ? "border-[1.5px] border-[#03bf93]"
                          : "border border-white/25";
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
                        className={`inline-flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-lg p-[2px] transition-colors ${activeRing}`}
                      >
                        <span
                          style={{ backgroundColor: option.hex }}
                          className="block h-full w-full rounded-[5px] border border-white/20"
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="hidden font-sans text-[11.5px] font-medium !text-white/80 min-[390px]:inline">
                  {hasDualCutout && !colorOverride ? (
                    <>
                      <span className="dark:hidden">Black</span>
                      <span className="hidden dark:inline">Off-White</span>
                    </>
                  ) : (
                    activeColor.label
                  )}
                </span>
              </div>
            </div>

            {/* Row 2: Size label + Size guide */}
            {!product.comingSoon ? (
              <div className="mt-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-sans text-[12.5px] font-semibold !text-white">
                    Size
                  </span>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="cursor-pointer border-b-[1.5px] border-[#03bf93] pb-[1px] font-serif text-[14px] italic font-medium leading-tight !text-white transition-colors hover:!text-[#03bf93]"
                  >
                    Size guide
                  </button>
                </div>
                <div
                  className={`scrollbar-hide mt-2 flex items-center gap-1.5 overflow-x-auto ${
                    sizeOptions.length > 1 ? "justify-between" : "justify-start"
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
                        className={`inline-flex h-9 min-w-[44px] flex-1 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg px-2 font-sans text-[11.5px] uppercase tracking-[0.04em] transition-colors ${
                          sizeOptions.length === 1 ? "max-w-[110px]" : ""
                        } ${
                          active
                            ? "!bg-white font-semibold !text-black"
                            : "bg-white/12 font-medium !text-white/85 hover:bg-white/20"
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="mt-3 font-sans text-[11.5px] !text-white/70">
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
                className="flex h-12 flex-1 cursor-pointer items-center justify-center rounded-xl !bg-white px-4 font-sans text-[12px] font-semibold uppercase tracking-[0.18em] !text-black transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {product.comingSoon ? "Coming Soon" : justAdded ? "Added ✓" : "Add to Bag"}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-pressed={isSaved}
                aria-label={`${isSaved ? "Remove" : "Save"} ${product.name} ${isSaved ? "from" : "to"} wishlist`}
                className={`inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
                  isSaved
                    ? "border-[#03bf93] bg-[#03bf93]/20 !text-[#03bf93]"
                    : "border-white/40 bg-transparent !text-white hover:border-white"
                }`}
              >
                <StoreIcon name="heart" size={19} className={isSaved ? "fill-current" : ""} />
              </button>
            </div>

            {/* Row 4: Product details accordion (matches reference card footer) */}
            {product.specs?.length ? (
              <div className="mt-3 border-t border-white/12">
                <button
                  type="button"
                  aria-expanded={detailsOpen}
                  onClick={() => {
                    const willOpen = !detailsOpen;
                    const oldCardRect = mobileCardRef.current?.getBoundingClientRect();
                    const oldBackRect = backToShopRef.current?.getBoundingClientRect();
                    const backWasInViewAboveCard = Boolean(
                      oldCardRect &&
                        oldBackRect &&
                        oldBackRect.bottom > 0 &&
                        oldBackRect.top < oldCardRect.top + 80,
                    );

                    setDetailsOpen(willOpen);

                    if (willOpen && backWasInViewAboveCard) {
                      window.requestAnimationFrame(() => {
                        const cardRect = mobileCardRef.current?.getBoundingClientRect();
                        const backRect = backToShopRef.current?.getBoundingClientRect();
                        if (!cardRect || !backRect) return;
                        const desiredBottom = cardRect.top - 24;
                        if (backRect.bottom > desiredBottom) {
                          const delta = Math.ceil(backRect.bottom - desiredBottom);
                          const reduceMotion = window.matchMedia(
                            "(prefers-reduced-motion: reduce)",
                          ).matches;
                          const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";
                          if (window.scrollY === 0 && document.body.scrollTop > 0) {
                            document.body.scrollBy({ top: delta, behavior });
                          } else {
                            window.scrollBy({ top: delta, behavior });
                          }
                        }
                      });
                    }
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 py-2.5 text-left font-sans text-[13.5px] font-medium !text-white"
                >
                  <span>Product details</span>
                  <span
                    aria-hidden="true"
                    className={`inline-block shrink-0 font-sans text-[20px] font-light leading-none !text-white/80 transition-transform duration-200 ${
                      detailsOpen ? "rotate-45 !text-[#03bf93]" : ""
                    }`}
                  >
                    +
                  </span>
                </button>
                {detailsOpen ? (
                  <ul className="scrollbar-hide max-h-32 space-y-1.5 overflow-y-auto pb-2 text-[12px] leading-relaxed !text-white/75">
                    {product.specs.map((spec) => (
                      <li key={spec} className="flex items-start gap-2">
                        <span aria-hidden="true" className="!text-[#03bf93]">
                          ―
                        </span>
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </div>

          <aside
            aria-label="Purchase options"
            className="hidden lg:block"
          >
            <div className="scrollbar-hide sticky top-[72px] flex max-h-[calc(100dvh-72px)] min-h-[calc(100dvh-72px)] flex-col overflow-y-auto pb-8 pt-10">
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

      <SizeGuideModal
        open={sizeGuideOpen}
        productCategory={product.category}
        directoryCategories={product.directoryCategories}
        categoryLabel={product.categoryLabel}
        onClose={() => setSizeGuideOpen(false)}
      />
    </div>
  );
}
