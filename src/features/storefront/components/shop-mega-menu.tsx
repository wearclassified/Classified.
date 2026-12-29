"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Link from "next/link";
import { directoryCategories, type DirectoryCategory } from "../data/category-directory";
import {
  FEATURED_BY_CATEGORY,
  FEATURED_BY_SUBCATEGORY,
  GENESIS_PREVIEW,
  MENU_THUMBNAILS,
  SUBMENU_THUMBNAILS,
  type FeaturedPreview,
} from "../data/shop-menu-media";

const LEFT_CATEGORY_IDS = ["upperwear", "warmwear", "bottomwear", "outerwear"] as const;
const RIGHT_CATEGORY_IDS = ["combos", "add-ons", "carrywear", "footwear"] as const;

const HOVER_DELAY_MS = 120;
const AIM_DELAY_MS = 260;

function stripHoverScale(className?: string): string {
  if (!className) return "object-center";
  return className.replace(/\bgroup-hover:scale-\[[^\]]+\]/g, "").trim() || "object-center";
}

type Point = { x: number; y: number };

function pointInTriangle(p: Point, a: Point, b: Point, c: Point): boolean {
  const sign = (p1: Point, p2: Point, p3: Point) =>
    (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
  const d1 = sign(p, a, b);
  const d2 = sign(p, b, c);
  const d3 = sign(p, c, a);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

function getOrderedCategories(ids: readonly string[]): DirectoryCategory[] {
  return ids
    .map((id) => directoryCategories.find((category) => category.id === id))
    .filter((category): category is DirectoryCategory => Boolean(category));
}

const leftCategories = getOrderedCategories(LEFT_CATEGORY_IDS);
const rightCategories = getOrderedCategories(RIGHT_CATEGORY_IDS);
const allOrderedCategories = [...leftCategories, ...rightCategories];

type ShopMegaMenuProps = {
  onClose: (restoreFocus?: boolean) => void;
};

/**
 * Editorial SHOP mega menu with fixed dimensions, transparent category cutouts,
 * sliding left divider + category strip on category hover, adjacent subcategory
 * drawer, and persistent Genesis campaign panel on the right.
 */
export function ShopMegaMenu({ onClose }: ShopMegaMenuProps) {
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [hoveredSubId, setHoveredSubId] = useState<string | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevPointerRef = useRef<Point | null>(null);
  const subcatPanelRef = useRef<HTMLDivElement>(null);
  const categoryRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const subcatLinkRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const lastPointerTypeRef = useRef<string>("mouse");

  const clearTimers = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (clearTimerRef.current) {
      clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  const scheduleCategory = (id: string, currentPoint: Point | null) => {
    if (clearTimerRef.current) {
      clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (activeCategoryId === id) return;

    // Use a slightly longer delay when expanding from all-8 view so gliding across column 1 to column 2 feels steady.
    let delay = activeCategoryId === null ? 180 : HOVER_DELAY_MS;
    const prev = prevPointerRef.current;
    const panelEl = subcatPanelRef.current;

    // Safe-triangle guard: delay switching when moving diagonally toward subcategories.
    if (activeCategoryId && prev && currentPoint && panelEl && currentPoint.x > prev.x) {
      const rect = panelEl.getBoundingClientRect();
      if (rect.width > 0) {
        const topLeft = { x: rect.left, y: rect.top - 12 };
        const bottomLeft = { x: rect.left, y: rect.bottom + 12 };
        if (pointInTriangle(currentPoint, prev, topLeft, bottomLeft)) {
          delay = AIM_DELAY_MS;
        }
      }
    }

    hoverTimerRef.current = setTimeout(() => {
      hoverTimerRef.current = null;
      setHoveredSubId(null);
      setActiveCategoryId(id);
    }, delay);
  };

  const scheduleClearCategory = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    clearTimerRef.current = setTimeout(() => {
      clearTimerRef.current = null;
      setHoveredSubId(null);
      setActiveCategoryId(null);
    }, HOVER_DELAY_MS);
  };

  const handleMiddlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") {
      prevPointerRef.current = { x: event.clientX, y: event.clientY };
    }
  };

  const handleCategoryKeyDown = (event: KeyboardEvent<HTMLAnchorElement>, index: number) => {
    const isLeftCol = index < 4;
    const row = index % 4;
    let targetIndex: number | null = null;

    if (event.key === "ArrowDown") {
      targetIndex = (isLeftCol ? 0 : 4) + ((row + 1) % 4);
    } else if (event.key === "ArrowUp") {
      targetIndex = (isLeftCol ? 0 : 4) + ((row + 3) % 4);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      const cat = allOrderedCategories[index];
      if (cat) {
        clearTimers();
        setHoveredSubId(null);
        setActiveCategoryId(cat.id);
        requestAnimationFrame(() => {
          subcatLinkRefs.current[0]?.focus();
        });
      }
      return;
    } else if (event.key === "ArrowLeft" && !isLeftCol) {
      event.preventDefault();
      const leftCat = allOrderedCategories[row];
      if (leftCat) {
        clearTimers();
        setHoveredSubId(null);
        setActiveCategoryId(leftCat.id);
        categoryRefs.current[leftCat.id]?.focus();
      }
      return;
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose(true);
      return;
    }

    if (targetIndex !== null) {
      event.preventDefault();
      const targetCat = allOrderedCategories[targetIndex];
      if (targetCat) {
        clearTimers();
        setHoveredSubId(null);
        setActiveCategoryId(targetCat.id);
        categoryRefs.current[targetCat.id]?.focus();
      }
    }
  };

  const handleSubcategoryKeyDown = (
    event: KeyboardEvent<HTMLAnchorElement>,
    subIndex: number,
    total: number,
  ) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      subcatLinkRefs.current[(subIndex + 1) % total]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      subcatLinkRefs.current[(subIndex + total - 1) % total]?.focus();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (activeCategoryId) {
        categoryRefs.current[activeCategoryId]?.focus();
      }
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      if (activeSide === "left") {
        const rightCat = allOrderedCategories[4];
        if (rightCat) {
          clearTimers();
          setHoveredSubId(null);
          setActiveCategoryId(rightCat.id);
          requestAnimationFrame(() => {
            categoryRefs.current[rightCat.id]?.focus();
          });
        }
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose(true);
    }
  };

  const activeCategory = activeCategoryId
    ? (directoryCategories.find((category) => category.id === activeCategoryId) ?? null)
    : null;
  const hasActiveCategory = Boolean(activeCategory);
  const activeSide: "left" | "right" | null = activeCategory
    ? (RIGHT_CATEGORY_IDS as readonly string[]).includes(activeCategory.id)
      ? "right"
      : "left"
    : null;

  const hoveredSub = activeCategory && hoveredSubId
    ? (activeCategory.subcategories.find((sub) => sub.id === hoveredSubId) ?? null)
    : null;

  const featuredPreview: FeaturedPreview = hoveredSub
    ? (FEATURED_BY_SUBCATEGORY[hoveredSub.id] ?? {
        id: `sub-${activeCategory!.id}-${hoveredSub.id}`,
        eyebrow: `Best in ${hoveredSub.name}`,
        title: hoveredSub.name,
        image: hoveredSub.image,
        imageAlt: hoveredSub.imageAlt,
        imagePosition: stripHoverScale(hoveredSub.imageClassName),
        href: hoveredSub.href,
      })
    : activeCategory
      ? (FEATURED_BY_CATEGORY[activeCategory.id] ?? GENESIS_PREVIEW)
      : GENESIS_PREVIEW;

  const renderSubcategoryContent = (side: "left" | "right") => {
    if (!activeCategory || activeSide !== side) return null;
    const showSubThumbs = activeCategory.subcategories.every((sub) =>
      Boolean(SUBMENU_THUMBNAILS[sub.id]),
    );
    const borderClass = "border-x !border-[#222222] dark:!border-zinc-200";
    const useMatchedRows = showSubThumbs && activeCategory.subcategories.length <= 4;
    return (
      <div
        key={activeCategory.id}
        onPointerLeave={() => setHoveredSubId(null)}
        className={`mega-subcat-enter flex h-full min-h-0 w-full flex-col justify-between px-3.5 py-4 xl:px-5 xl:py-5 ${borderClass}`}
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center justify-between gap-2">
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] !text-[#03bf93] dark:!text-[#027559] xl:text-[10.5px]">
              {activeCategory.name}
            </p>
            <button
              type="button"
              onClick={() => {
                clearTimers();
                setHoveredSubId(null);
                setActiveCategoryId(null);
              }}
              className="whitespace-nowrap font-mono text-[9px] font-medium uppercase tracking-[0.14em] !text-[#8a8a8a] transition-colors duration-200 hover:!text-[#03bf93] focus-visible:outline-none focus-visible:!text-[#03bf93] dark:!text-zinc-500 dark:hover:!text-[#027559] xl:text-[9.5px]"
            >
              All 8
            </button>
          </div>
          <ul
            className={
              showSubThumbs
                ? useMatchedRows
                  ? "my-2 grid min-h-0 flex-1 grid-rows-[repeat(4,minmax(0,1fr))] gap-1"
                  : "scrollbar-hide my-2 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto"
                : "mt-3.5 flex flex-col gap-1.5 xl:gap-2"
            }
            role="list"
          >
            {activeCategory.subcategories.map((sub, subIndex) => {
              const isSubActive = hoveredSubId === sub.id;
              const subThumb = showSubThumbs ? SUBMENU_THUMBNAILS[sub.id] : undefined;
              return (
                <li
                  key={sub.id}
                  className={showSubThumbs ? "flex min-h-0 items-center" : undefined}
                >
                  <Link
                    ref={(el) => {
                      subcatLinkRefs.current[subIndex] = el;
                    }}
                    href={sub.href}
                    onClick={() => onClose(false)}
                    onPointerEnter={() => setHoveredSubId(sub.id)}
                    onFocus={() => setHoveredSubId(sub.id)}
                    onKeyDown={(event) =>
                      handleSubcategoryKeyDown(
                        event,
                        subIndex,
                        activeCategory.subcategories.length,
                      )
                    }
                    className={`group/sub flex w-full items-center gap-3 rounded-lg py-1 pr-1 outline-none focus-visible:ring-1 focus-visible:ring-[#03bf93] dark:focus-visible:ring-[#027559] xl:gap-4 ${
                      showSubThumbs ? "" : "justify-between py-1.5"
                    }`}
                  >
                    {subThumb ? (
                      <span className="flex h-[56px] w-[56px] shrink-0 items-center justify-center xl:h-[72px] xl:w-[72px]">
                        <img
                          src={subThumb.src}
                          alt={subThumb.alt}
                          width={72}
                          height={72}
                          loading="eager"
                          decoding="async"
                          className="h-full w-full select-none object-contain"
                        />
                      </span>
                    ) : null}
                    <span className="flex min-w-0 items-center gap-1">
                      <span
                        className={`truncate text-[11px] font-bold uppercase tracking-[0.045em] transition-colors duration-200 ease-out motion-reduce:transition-none xl:text-[12.5px] ${
                          isSubActive
                            ? "!text-[#03bf93] dark:!text-[#027559]"
                            : "!text-[#f5f5f5] group-hover/sub:!text-[#03bf93] focus-visible:!text-[#03bf93] dark:!text-[#0a0a0a] dark:group-hover/sub:!text-[#027559]"
                        }`}
                      >
                        {sub.name}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`inline-block shrink-0 text-[10.5px] leading-none !text-[#03bf93] transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none dark:!text-[#027559] xl:text-[11.5px] ${
                          isSubActive
                            ? "translate-x-0 opacity-100"
                            : "-translate-x-1 opacity-0 group-hover/sub:translate-x-0 group-hover/sub:opacity-100"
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

        <Link
          href={`/shop/?category=${activeCategory.id}`}
          onClick={() => onClose(false)}
          className="group/cta inline-flex shrink-0 items-center gap-1 whitespace-nowrap border-t !border-[#262626] pt-3.5 text-[9px] font-semibold uppercase tracking-[0.09em] !text-[#03bf93] transition-opacity duration-200 hover:opacity-85 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#03bf93] dark:!border-zinc-200 dark:!text-[#027559] dark:focus-visible:ring-[#027559] xl:text-[10px] xl:tracking-[0.11em]"
        >
          <span className="truncate">Shop All {activeCategory.name}</span>
          <span
            aria-hidden="true"
            className="inline-block shrink-0 transition-transform duration-200 ease-out group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
          >
            →
          </span>
        </Link>
      </div>
    );
  };

  const renderCategoryColumn = (
    categories: DirectoryCategory[],
    colOffset: number,
    isHidden: boolean,
  ) => {
    const linkPaddingClass = hasActiveCategory
      ? "pl-4 pr-3 xl:pl-6 xl:pr-4"
      : colOffset === 0
        ? "pl-5 pr-2 xl:pl-7 xl:pr-3"
        : "pl-2 pr-5 xl:pl-3 xl:pr-7";

    return (
      <ul className="grid h-full min-h-0 grid-rows-[repeat(4,minmax(0,1fr))] gap-0" role="list">
        {categories.map((category, rowIndex) => {
          const index = colOffset + rowIndex;
          const isActive = activeCategoryId === category.id;
          const thumb = MENU_THUMBNAILS[category.id];
          return (
            <li key={category.id} className="flex h-full min-h-0 w-full items-stretch">
              <Link
                ref={(el) => {
                  categoryRefs.current[category.id] = el;
                }}
                href={`/categories/${category.id}/`}
                tabIndex={isHidden ? -1 : undefined}
                onPointerDown={(event) => {
                  lastPointerTypeRef.current = event.pointerType;
                }}
                onPointerEnter={(event) => {
                  if (isHidden || event.pointerType !== "mouse") return;
                  scheduleCategory(category.id, { x: event.clientX, y: event.clientY });
                }}
                onFocus={() => {
                  if (isHidden) return;
                  clearTimers();
                  setHoveredSubId(null);
                  setActiveCategoryId(category.id);
                }}
                onKeyDown={(event) => handleCategoryKeyDown(event, index)}
                onClick={(event) => {
                  // On touch devices, first tap previews subcategories; second tap navigates.
                  if (lastPointerTypeRef.current !== "mouse" && activeCategoryId !== category.id) {
                    event.preventDefault();
                    clearTimers();
                    setHoveredSubId(null);
                    setActiveCategoryId(category.id);
                    return;
                  }
                  onClose(false);
                }}
                className={`group/cat flex h-full w-full items-center gap-3 outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#03bf93] dark:focus-visible:ring-[#027559] xl:gap-4 ${linkPaddingClass}`}
              >
                <span
                  className={`flex shrink-0 items-center justify-center transition-[width,height] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    hasActiveCategory
                      ? "h-[56px] w-[56px] xl:h-[72px] xl:w-[72px]"
                      : "h-[64px] w-[64px] xl:h-[80px] xl:w-[80px]"
                  }`}
                >
                  {thumb ? (
                    <img
                      src={thumb.src}
                      alt={thumb.alt}
                      width={80}
                      height={80}
                      loading="eager"
                      decoding="async"
                      className="h-full w-full select-none object-contain"
                    />
                  ) : null}
                </span>
                <span className="flex min-w-0 items-center gap-1">
                  <span
                    className={`truncate text-[11px] font-bold uppercase tracking-[0.045em] transition-colors duration-200 ease-out motion-reduce:transition-none xl:text-[12.5px] ${
                      isActive
                        ? "!text-[#03bf93] dark:!text-[#027559]"
                        : "!text-[#f5f5f5] group-hover/cat:!text-[#03bf93] dark:!text-[#0a0a0a] dark:group-hover/cat:!text-[#027559]"
                    }`}
                  >
                    {category.name}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`inline-block shrink-0 text-[10.5px] leading-none transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none !text-[#03bf93] dark:!text-[#027559] xl:text-[11.5px] ${
                      isActive
                        ? "translate-x-0 opacity-100"
                        : "-translate-x-1 opacity-0 group-hover/cat:translate-x-0 group-hover/cat:opacity-100"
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
    );
  };

  return (
    <div
      onPointerMove={handleMiddlePointerMove}
      className={`grid h-[468px] w-full grid-rows-[minmax(0,1fr)] overflow-hidden p-6 transition-[grid-template-columns] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none xl:h-[520px] xl:p-8 ${
        activeSide === "left"
          ? "grid-cols-[20%_26%_26%_0%_0%_28%]"
          : activeSide === "right"
            ? "grid-cols-[20%_0%_0%_26%_26%_28%]"
            : "grid-cols-[22%_24.5%_0%_24.5%_0%_29%]"
      }`}
    >
      {/* Left Section — The Wardrobe. (grey stick slides left to sit tightly beside copy) */}
      <div
        onPointerEnter={scheduleClearCategory}
        className={`flex h-full min-h-0 min-w-0 flex-col border-r !border-[#222222] transition-[padding] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:!border-zinc-200 ${
          hasActiveCategory ? "pr-3 xl:pr-5" : "pr-5 xl:pr-8"
        }`}
      >
        <div className="pt-4 xl:pt-5">
          <h2 className="whitespace-nowrap text-[1.18rem] font-bold tracking-[-0.025em] !text-white dark:!text-[#0a0a0a] xl:text-[1.48rem]">
            The Wardrobe.
          </h2>
          <p className="mt-2.5 max-w-[180px] text-[11.5px] italic leading-[1.45] !text-[#a1a1aa] dark:!text-zinc-600 xl:text-[12.5px]">
            Everyday pieces. Individual expression.
          </p>
          <Link
            href="/shop/"
            onClick={() => onClose(false)}
            className="group/all mt-6 inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] !text-[#03bf93] transition-opacity duration-200 hover:opacity-85 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#03bf93] dark:!text-[#027559] dark:focus-visible:ring-[#027559] xl:text-[11px]"
          >
            <span>Shop All</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 ease-out group-hover/all:translate-x-0.5 motion-reduce:transition-none"
            >
              →
            </span>
          </Link>
        </div>

        <ul className="mt-14 flex flex-col gap-4 xl:mt-16" role="list">
          <li>
            <Link
              href="/#latest-drops"
              onClick={() => onClose(false)}
              className="whitespace-nowrap text-[13px] font-medium tracking-[-0.01em] !text-[#f4f4f5] transition-colors duration-200 ease-out hover:!text-[#03bf93] focus-visible:outline-none focus-visible:!text-[#03bf93] dark:!text-zinc-900 dark:hover:!text-[#027559] dark:focus-visible:!text-[#027559] xl:text-[14px]"
            >
              New Arrivals
            </Link>
          </li>
          <li>
            <Link
              href="/product/core-oversized-tee/"
              onClick={() => onClose(false)}
              className="whitespace-nowrap text-[13px] font-medium tracking-[-0.01em] !text-[#f4f4f5] transition-colors duration-200 ease-out hover:!text-[#03bf93] focus-visible:outline-none focus-visible:!text-[#03bf93] dark:!text-zinc-900 dark:hover:!text-[#027559] dark:focus-visible:!text-[#027559] xl:text-[14px]"
            >
              Best Sellers
            </Link>
          </li>
        </ul>
      </div>

      {/* Left Category Column — UPPERWEAR..OUTERWEAR (hidden when right column is active) */}
      <div
        aria-hidden={activeSide === "right"}
        className={`h-full min-h-0 min-w-0 overflow-hidden transition-[opacity] duration-[220ms] ease-out motion-reduce:transition-none ${
          activeSide === "right" ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        {renderCategoryColumn(leftCategories, 0, activeSide === "right")}
      </div>

      {/* Subcategory Slot for LEFT column (UPPERWEAR..OUTERWEAR) */}
      <div
        ref={activeSide === "left" ? subcatPanelRef : undefined}
        onPointerEnter={clearTimers}
        aria-hidden={activeSide !== "left"}
        className={`h-full min-h-0 min-w-0 overflow-hidden transition-[opacity] duration-200 ease-out motion-reduce:transition-none ${
          activeSide === "left" ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {renderSubcategoryContent("left")}
      </div>

      {/* Right Category Column — COMBOS..FOOTWEAR (hidden when left column is active) */}
      <div
        aria-hidden={activeSide === "left"}
        className={`h-full min-h-0 min-w-0 overflow-hidden transition-[opacity] duration-[220ms] ease-out motion-reduce:transition-none ${
          activeSide === "left" ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        {renderCategoryColumn(rightCategories, 4, activeSide === "left")}
      </div>

      {/* Subcategory Slot for RIGHT column (COMBOS..FOOTWEAR) */}
      <div
        ref={activeSide === "right" ? subcatPanelRef : undefined}
        onPointerEnter={clearTimers}
        aria-hidden={activeSide !== "right"}
        className={`h-full min-h-0 min-w-0 overflow-hidden transition-[opacity] duration-200 ease-out motion-reduce:transition-none ${
          activeSide === "right" ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {renderSubcategoryContent("right")}
      </div>

      {/* Right Section — Dynamic Top/Best Product Preview */}
      <div className="h-full min-h-0 min-w-0 pl-1.5 xl:pl-2.5">
        <Link
          href={featuredPreview.href}
          onClick={() => onClose(false)}
          className="group/genesis relative block h-full w-full overflow-hidden rounded-xl !bg-[#0a1e18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#03bf93]"
        >
          <img
            key={featuredPreview.id}
            src={featuredPreview.image}
            alt={featuredPreview.imageAlt}
            loading="eager"
            decoding="async"
            className={`mega-img-enter absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover/genesis:scale-[1.02] motion-reduce:transition-none ${
              featuredPreview.imagePosition ?? "object-center"
            }`}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
          />
          <span
            key={`${featuredPreview.id}-caption`}
            className="mega-img-enter absolute inset-x-4 bottom-4 flex flex-col gap-0.5 xl:inset-x-5 xl:bottom-5"
          >
            {featuredPreview.eyebrow ? (
              <span className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.18em] !text-[#03bf93] xl:text-[9.5px]">
                {featuredPreview.eyebrow}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold leading-tight tracking-[-0.01em] !text-white xl:text-[14.5px]">
              <span className="truncate">{featuredPreview.title}</span>
              <span
                aria-hidden="true"
                className="inline-block shrink-0 !text-[#03bf93] transition-transform duration-200 ease-out group-hover/genesis:translate-x-0.5 motion-reduce:transition-none"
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
