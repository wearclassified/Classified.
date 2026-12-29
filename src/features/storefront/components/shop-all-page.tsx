"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { formatCurrencyPrice, useCurrency } from "../currency";
import {
  getDiscountPercent,
  storeProducts,
  type StoreProduct,
} from "../data/catalog";
import { directoryCategories } from "../data/category-directory";
import { useStorefrontWishlist } from "../hooks/use-storefront-wishlist";
import { StoreIcon } from "./store-icon";
import { useStorefrontActions } from "./storefront-page-shell";

const MAX_PRICE_CAP = 5500;
const MIN_PRICE_FLOOR = 0;

const GSM_OPTIONS = [280, 320, 460, 480] as const;

const LEGACY_CATEGORY_MAP: Record<string, string> = {
  tees: "upperwear",
  hoodies: "warmwear",
  pants: "bottomwear",
  addons: "add-ons",
};

function resolveCategoryParam(raw: string): string | null {
  if (!raw) return null;
  const mapped = LEGACY_CATEGORY_MAP[raw] ?? raw;
  return directoryCategories.some((cat) => cat.id === mapped) ? mapped : null;
}

function resolveSubcategoryParam(raw: string): { categoryId: string; subcategoryId: string } | null {
  if (!raw) return null;
  for (const cat of directoryCategories) {
    const sub = cat.subcategories.find((item) => item.id === raw);
    if (sub) return { categoryId: cat.id, subcategoryId: sub.id };
  }
  return null;
}

function getAllowedSubcategoryIds(categoryIds: string[]): Set<string> {
  const allowed = new Set<string>();
  const source =
    categoryIds.length > 0
      ? directoryCategories.filter((cat) => categoryIds.includes(cat.id))
      : directoryCategories;
  for (const cat of source) {
    for (const sub of cat.subcategories) {
      allowed.add(sub.id);
    }
  }
  return allowed;
}

type AvailabilityFilter = "in-stock" | "coming-soon" | "limited";
type PricePreset = "under-3000" | "3000-4600" | "4600-plus";

const AVAILABILITY_OPTIONS: { id: AvailabilityFilter; label: string }[] = [
  { id: "in-stock", label: "In Stock" },
  { id: "coming-soon", label: "Coming Soon" },
  { id: "limited", label: "Limited Edition" },
];

function FilterSection({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-zinc-200 py-5 dark:border-[#1f1f1f]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between text-left font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] text-zinc-950 transition-colors hover:text-[#027559] dark:text-white dark:hover:text-[#03bf93]"
      >
        <span>{title}</span>
        <StoreIcon
          name="chevron-down"
          size={14}
          className={`text-[#027559] transition-transform duration-200 ease-out motion-reduce:transition-none dark:text-[#03bf93] ${
            open ? "rotate-0" : "-rotate-180"
          }`}
        />
      </button>
      <div
        aria-hidden={!open}
        className={`grid transition-[grid-template-rows,opacity,visibility] duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          open ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="pt-3.5">{children}</div>
        </div>
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-8 cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-medium leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93] ${
        active
          ? "border-zinc-950 bg-zinc-950 text-white dark:border-[#03bf93] dark:bg-[#03bf93] dark:text-[#051410]"
          : "border-zinc-300 bg-transparent text-zinc-900 hover:border-zinc-950 dark:border-[#2a2a2a] dark:bg-[#111111] dark:text-zinc-200 dark:hover:border-zinc-500 dark:hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function toggleInList<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

const APPAREL_QUICK_SIZES = ["M", "L", "XL", "2XL", "3XL", "4XL"] as const;
const FOOTWEAR_QUICK_SIZES = ["40", "41", "42", "43", "44", "45"] as const;
const ONE_SIZE_QUICK = ["One Size"] as const;

function getCardSizeOptions(product: StoreProduct): readonly string[] {
  const dirCats = product.directoryCategories ?? [];
  if (dirCats.includes("footwear")) return FOOTWEAR_QUICK_SIZES;
  if (dirCats.includes("add-ons") || dirCats.includes("carrywear")) return ONE_SIZE_QUICK;
  return APPAREL_QUICK_SIZES;
}

const RESPONSIVE_SRCSET_IMAGES = new Set([
  "/images/product-classified-beanie.webp",
  "/images/product-core-oversized-tee.webp",
  "/images/product-signature-hoodie.webp",
  "/images/product-utility-cargo-pant.webp",
  "/images/subcategory-acid-wash.webp",
  "/images/subcategory-heavyweight.webp",
  "/images/subcategory-hoodie-zip-up.webp",
]);

function ShopProductCard({
  product,
  saved,
  onToggleSaved,
  onQuickAdd,
}: {
  product: StoreProduct;
  saved: boolean;
  onToggleSaved: () => void;
  onQuickAdd: (size: string) => void;
}) {
  const currency = useCurrency();
  const sizeOptions = useMemo(() => getCardSizeOptions(product), [product]);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [sizePrompt, setSizePrompt] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1100);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  useEffect(() => {
    if (!sizePrompt) return;
    const timer = window.setTimeout(() => setSizePrompt(false), 1100);
    return () => window.clearTimeout(timer);
  }, [sizePrompt]);

  const discountPercent = getDiscountPercent(product.price, product.originalPrice);
  const badgeText = product.comingSoon
    ? "Coming Soon"
    : discountPercent
      ? `Save ${discountPercent}%`
      : (product.dropBadge ?? product.label ?? null);
  const isDiscountBadge = !product.comingSoon && Boolean(discountPercent);

  return (
    <article className="flex min-w-0 flex-col bg-transparent">
      {/* Open-Canvas Product Media (hover scoped strictly to image frame) */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-md bg-zinc-100 dark:bg-[#141414]">
        <Link
          href={`/product/${product.id}/`}
          className="group/media relative block h-full w-full"
        >
          <img
            src={product.image}
            srcSet={
              RESPONSIVE_SRCSET_IMAGES.has(product.image)
                ? `${product.image.replace(/\.webp$/, "-300.webp")} 300w, ${product.image.replace(/\.webp$/, "-420.webp")} 420w, ${product.image} 720w`
                : undefined
            }
            sizes="(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 22vw"
            alt={product.imageAlt}
            loading="lazy"
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover object-top transition-[transform,opacity] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none group-hover/media:scale-[1.03] ${
              product.hoverImage ? "group-hover/media:opacity-0" : ""
            }`}
          />
          {product.hoverImage ? (
            <img
              src={product.hoverImage}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-0 transition-[transform,opacity] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none group-hover/media:scale-[1.03] group-hover/media:opacity-100"
            />
          ) : null}
        </Link>

        {/* Bottom-left status / savings pill (matching reference card placement) */}
        {badgeText ? (
          <span
            className={`pointer-events-none absolute bottom-2.5 left-2.5 rounded-[4px] px-2.5 py-1 font-sans text-[10px] font-semibold leading-none tracking-[0.02em] sm:bottom-3 sm:left-3 sm:text-[11px] ${
              isDiscountBadge
                ? "!bg-[#027559] !text-white dark:!bg-[#03bf93] dark:!text-[#051410]"
                : "!bg-black !text-white dark:!bg-white dark:!text-black"
            }`}
          >
            {badgeText}
          </span>
        ) : null}

        {/* Quiet Wishlist Heart */}
        <button
          type="button"
          onClick={onToggleSaved}
          aria-pressed={saved}
          aria-label={`${saved ? "Remove" : "Save"} ${product.name} ${saved ? "from" : "to"} wishlist`}
          className={`absolute right-2 top-2 z-10 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-[transform,color] duration-150 ease-out hover:scale-110 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#03bf93] sm:right-2.5 sm:top-2.5 ${
            saved ? "text-[#03bf93]" : "text-white/95 hover:text-white"
          }`}
        >
          <StoreIcon
            name="heart"
            size={20}
            className={`h-[18px] w-[18px] drop-shadow-[0_1px_5px_rgba(0,0,0,0.85)] sm:h-5 sm:w-5 ${
              saved ? "fill-[#03bf93]" : ""
            }`}
          />
        </button>
      </div>

      {/* Title & Price (hover scoped strictly to link) */}
      <Link href={`/product/${product.id}/`} className="group/title mt-3 block min-w-0">
        <h3 className="truncate font-sans text-[13px] font-normal leading-snug tracking-[-0.005em] text-zinc-900 transition-colors duration-150 ease-out group-hover/title:text-[#027559] sm:text-[14.5px] dark:text-zinc-100 dark:group-hover/title:text-[#03bf93]">
          {product.name}
        </h3>

        <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          {product.comingSoon ? (
            <span className="font-sans text-[12.5px] font-medium text-zinc-500 sm:text-[13.5px] dark:text-neutral-400">
              Coming Soon
            </span>
          ) : (
            <>
              <span className="font-sans text-[13px] font-semibold tracking-[-0.01em] text-zinc-950 tabular-nums sm:text-[14.5px] dark:text-white">
                {formatCurrencyPrice(product.price ?? 0, currency)}
              </span>
              {product.originalPrice ? (
                <span className="font-sans text-[11.5px] font-normal text-zinc-400 line-through tabular-nums sm:text-[13px] dark:text-neutral-500">
                  {formatCurrencyPrice(product.originalPrice, currency)}
                </span>
              ) : null}
            </>
          )}
        </div>
      </Link>

      {/* Inline Size Selector Pills + Circular Quick-Add (+) Button */}
      {!product.comingSoon ? (
        <div
          aria-label={`Select size and add ${product.name}`}
          className="mt-2.5 flex items-center gap-1.5"
        >
          <div className="scrollbar-hide flex min-w-0 items-center gap-1 overflow-x-auto">
            {sizeOptions.map((size) => {
              const active = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedSize((prev) => (prev === size ? null : size));
                    setSizePrompt(false);
                  }}
                  className={`inline-flex h-[24px] min-w-[24px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-[4px] border px-1.5 font-sans text-[9.5px] font-medium uppercase leading-none tracking-[0.02em] transition-[background-color,border-color,color,transform] duration-[120ms] ease-out active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] sm:h-[26px] sm:min-w-[26px] sm:px-1.5 sm:text-[10px] dark:focus-visible:ring-[#03bf93] ${
                    active
                      ? "border-black !bg-black font-semibold !text-white dark:border-white dark:!bg-white dark:!text-black"
                      : sizePrompt
                        ? "border-[#027559] bg-[#027559]/10 text-[#027559] dark:border-[#03bf93] dark:bg-[#03bf93]/15 dark:text-[#03bf93]"
                        : "border-zinc-300/90 bg-transparent text-zinc-700 hover:border-zinc-900 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-white dark:hover:text-white"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              const targetSize =
                selectedSize ?? (sizeOptions.length === 1 ? sizeOptions[0] : null);
              if (!targetSize) {
                setSizePrompt(true);
                return;
              }
              onQuickAdd(targetSize);
              setJustAdded(true);
            }}
            aria-label={
              selectedSize
                ? `Add ${product.name} size ${selectedSize} to bag`
                : sizeOptions.length === 1
                  ? `Add ${product.name} (${sizeOptions[0]}) to bag`
                  : `Select a size for ${product.name} before adding to bag`
            }
            className={`inline-flex h-[24px] w-[24px] shrink-0 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 ease-out hover:scale-105 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] sm:h-[26px] sm:w-[26px] dark:focus-visible:ring-[#03bf93] ${
              justAdded
                ? "!bg-[#027559] !text-white dark:!bg-[#03bf93] dark:!text-[#051410]"
                : "!bg-black !text-white hover:!bg-[#027559] dark:!bg-white dark:!text-black dark:hover:!bg-[#03bf93] dark:hover:!text-[#051410]"
            }`}
          >
            <StoreIcon name={justAdded ? "check" : "plus"} size={13} />
          </button>
        </div>
      ) : null}
    </article>
  );
}

/**
 * Editorial "The Shop" page featuring an oversized centered title, collapsible
 * left filter sidebar aligned with the 8-category / 34-subcategory directory,
 * and responsive product grid.
 */
export function ShopAllPage() {
  const searchParams = useSearchParams();
  const rawCategory = searchParams.get("category")?.trim().toLowerCase() ?? "";
  const rawSubcategory = searchParams.get("subcategory")?.trim().toLowerCase() ?? "";
  const paramKey = `${rawCategory}::${rawSubcategory}`;
  return (
    <ShopAllPageInner
      key={paramKey}
      rawCategory={rawCategory}
      rawSubcategory={rawSubcategory}
    />
  );
}

function ShopAllPageInner({
  rawCategory,
  rawSubcategory,
}: {
  rawCategory: string;
  rawSubcategory: string;
}) {
  const router = useRouter();
  const currency = useCurrency();
  const { addToCart } = useStorefrontActions();

  const resolvedSub = resolveSubcategoryParam(rawSubcategory);
  const resolvedCategory = resolveCategoryParam(rawCategory) ?? resolvedSub?.categoryId ?? null;

  const [selectedCategories, setSelectedCategories] = useState<string[]>(() =>
    resolvedCategory ? [resolvedCategory] : [],
  );
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>(() =>
    resolvedSub ? [resolvedSub.subcategoryId] : [],
  );
  const [selectedGsm, setSelectedGsm] = useState<number[]>([]);
  const [selectedAvailability, setSelectedAvailability] = useState<AvailabilityFilter[]>([]);
  const [pricePreset, setPricePreset] = useState<PricePreset | null>(null);
  const [maxPrice, setMaxPrice] = useState<number>(MAX_PRICE_CAP);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const filterTriggerRef = useRef<HTMLButtonElement>(null);
  const { wishlist, toggleWishlist } = useStorefrontWishlist();

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileFiltersOpen(false);
        filterTriggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileFiltersOpen]);

  const activeFilterCount =
    selectedCategories.length +
    selectedSubcategories.length +
    selectedGsm.length +
    selectedAvailability.length +
    (pricePreset ? 1 : 0) +
    (maxPrice < MAX_PRICE_CAP ? 1 : 0);

  const toggleCategory = (categoryId: string) => {
    const next = toggleInList(selectedCategories, categoryId);
    const allowedSubs = getAllowedSubcategoryIds(next);
    setSelectedCategories(next);
    setSelectedSubcategories((subs) => subs.filter((id) => allowedSubs.has(id)));
  };

  const toggleSubcategory = (subcategoryId: string, parentCategoryId: string) => {
    if (selectedCategories.length > 0 && !selectedCategories.includes(parentCategoryId)) {
      setSelectedCategories([]);
      setSelectedSubcategories([subcategoryId]);
      return;
    }
    setSelectedSubcategories((current) => toggleInList(current, subcategoryId));
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSelectedSubcategories([]);
    setSelectedGsm([]);
    setSelectedAvailability([]);
    setPricePreset(null);
    setMaxPrice(MAX_PRICE_CAP);
    if (rawCategory || rawSubcategory) {
      router.replace("/shop/", { scroll: false });
    }
  };

  const applyPricePreset = (preset: PricePreset) => {
    if (pricePreset === preset) {
      setPricePreset(null);
      setMaxPrice(MAX_PRICE_CAP);
      return;
    }
    setPricePreset(preset);
    if (preset === "under-3000") setMaxPrice(3000);
    else if (preset === "3000-4600") setMaxPrice(4600);
    else setMaxPrice(MAX_PRICE_CAP);
  };

  const catalogHeading = useMemo(() => {
    if (selectedSubcategories.length === 1) {
      const subId = selectedSubcategories[0];
      for (const cat of directoryCategories) {
        const sub = cat.subcategories.find((item) => item.id === subId);
        if (sub) {
          return selectedCategories.length === 1 ? `${cat.name} / ${sub.name}` : sub.name;
        }
      }
    }
    if (selectedCategories.length === 1) {
      const cat = directoryCategories.find((item) => item.id === selectedCategories[0]);
      if (cat) return cat.name;
    }
    return "All Products";
  }, [selectedCategories, selectedSubcategories]);

  const filteredProducts = useMemo(() => {
    let list = storeProducts.filter((product) => {
      const productCats = product.directoryCategories ?? [];
      const productSubs = product.directorySubcategories ?? [];

      if (
        selectedCategories.length > 0 &&
        !selectedCategories.some((catId) => productCats.includes(catId))
      ) {
        return false;
      }

      if (
        selectedSubcategories.length > 0 &&
        !selectedSubcategories.some((subId) => productSubs.includes(subId))
      ) {
        return false;
      }

      if (selectedGsm.length > 0 && (!product.gsm || !selectedGsm.includes(product.gsm))) {
        return false;
      }

      if (selectedAvailability.length > 0) {
        const matchesAvailability = selectedAvailability.some((status) => {
          if (status === "in-stock") return !product.comingSoon;
          if (status === "coming-soon") return Boolean(product.comingSoon);
          return product.label === "Limited" || product.dropBadge === "Limited";
        });
        if (!matchesAvailability) return false;
      }

      if (pricePreset) {
        if (typeof product.price !== "number") return false;
        if (pricePreset === "under-3000" && product.price >= 3000) return false;
        if (pricePreset === "3000-4600" && (product.price < 3000 || product.price > 4600)) {
          return false;
        }
        if (pricePreset === "4600-plus" && product.price <= 4600) return false;
      } else if (maxPrice < MAX_PRICE_CAP) {
        if (typeof product.price !== "number" || product.price > maxPrice) return false;
      }

      return true;
    });

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => (a.price ?? 99999) - (b.price ?? 99999));
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    }

    return list;
  }, [
    selectedCategories,
    selectedSubcategories,
    selectedGsm,
    selectedAvailability,
    pricePreset,
    maxPrice,
    sortBy,
  ]);

  const rangeMinLabel = formatCurrencyPrice(MIN_PRICE_FLOOR, currency);
  const rangeMaxLabel = formatCurrencyPrice(
    pricePreset === "4600-plus" ? MAX_PRICE_CAP : maxPrice,
    currency,
  );

  const renderFilterSections = (constrainCategories: boolean) => (
    <>
      <FilterSection title="By Category" defaultOpen>
        <div
          className={
            constrainCategories
              ? "scrollbar-hide max-h-72 space-y-4 overflow-y-auto pr-1"
              : "space-y-4"
          }
        >
          {directoryCategories.map((cat) => {
            const isCatActive = selectedCategories.includes(cat.id);
            return (
              <div key={cat.id}>
                <button
                  type="button"
                  aria-pressed={isCatActive}
                  onClick={() => toggleCategory(cat.id)}
                  className={`mb-2 cursor-pointer font-mono text-[10px] font-bold uppercase tracking-[0.16em] transition-colors ${
                    isCatActive
                      ? "text-[#027559] dark:text-[#03bf93]"
                      : "text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                  }`}
                >
                  {cat.name}
                </button>
                <div className="flex flex-wrap gap-2">
                  {cat.subcategories.map((sub) => (
                    <FilterChip
                      key={sub.id}
                      active={selectedSubcategories.includes(sub.id)}
                      onClick={() => toggleSubcategory(sub.id, cat.id)}
                    >
                      {sub.name}
                    </FilterChip>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Price Range">
        <p className="text-[13px] font-semibold text-zinc-950 tabular-nums dark:text-white">
          {pricePreset === "4600-plus"
            ? `${formatCurrencyPrice(4600, currency)}+`
            : `${rangeMinLabel} – ${rangeMaxLabel}`}
        </p>

        <input
          type="range"
          min={2000}
          max={MAX_PRICE_CAP}
          step={100}
          value={maxPrice}
          aria-label="Maximum price"
          onChange={(e) => {
            setPricePreset(null);
            setMaxPrice(Number(e.target.value));
          }}
          className="mt-3.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-[#027559] dark:bg-zinc-800 dark:accent-[#03bf93]"
        />

        <p className="mt-4 font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400">
          Quick Picks
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <FilterChip
            active={pricePreset === "under-3000"}
            onClick={() => applyPricePreset("under-3000")}
          >
            Under {formatCurrencyPrice(3000, currency)}
          </FilterChip>
          <FilterChip
            active={pricePreset === "3000-4600"}
            onClick={() => applyPricePreset("3000-4600")}
          >
            {formatCurrencyPrice(3000, currency)}–{formatCurrencyPrice(4600, currency)}
          </FilterChip>
          <FilterChip
            active={pricePreset === "4600-plus"}
            onClick={() => applyPricePreset("4600-plus")}
          >
            {formatCurrencyPrice(4600, currency)}+
          </FilterChip>
        </div>
      </FilterSection>

      <FilterSection title="Fabric Weight">
        <div className="flex flex-wrap gap-1.5">
          {GSM_OPTIONS.map((gsm) => (
            <FilterChip
              key={gsm}
              active={selectedGsm.includes(gsm)}
              onClick={() => setSelectedGsm((current) => toggleInList(current, gsm))}
            >
              {gsm} GSM
            </FilterChip>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Availability">
        <div className="flex flex-wrap gap-1.5">
          {AVAILABILITY_OPTIONS.map((option) => (
            <FilterChip
              key={option.id}
              active={selectedAvailability.includes(option.id)}
              onClick={() =>
                setSelectedAvailability((current) => toggleInList(current, option.id))
              }
            >
              {option.label}
            </FilterChip>
          ))}
        </div>
      </FilterSection>
    </>
  );

  return (
    <div className="bg-[#ffffff] pb-14 text-zinc-950 transition-colors dark:bg-[#080808] dark:text-[#f5f5f5] sm:pb-20">
      {/* Oversized Centered Editorial Title ("The Shop") */}
      <div className="overflow-hidden border-b border-zinc-200 px-4 pt-6 dark:border-zinc-800/90 sm:px-8 sm:pt-10 lg:px-14 lg:pt-12">
        <h1 className="translate-y-[0.13em] select-none whitespace-nowrap text-center text-[clamp(2.35rem,9.5vw,8.5rem)] font-bold leading-[0.82] tracking-[-0.045em] text-zinc-950 dark:text-white">
          Classified. Store
        </h1>
      </div>

      {/* Main Catalog Container */}
      <div
        id="all-products"
        className="mx-auto w-full scroll-mt-14 px-4 pt-6 sm:px-8 sm:pt-8 lg:scroll-mt-[72px] lg:pt-10 xl:px-16"
      >
        {/* Top Meta & Controls Bar */}
        <div className="mb-6 border-b border-zinc-200 pb-4 dark:border-[#1f1f1f] sm:mb-8 sm:pb-5">
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
            {/* Heading + Live Result Count */}
            <div className="flex items-baseline justify-between gap-4 lg:justify-start lg:gap-4">
              <h2 className="min-w-0 truncate text-xl font-extrabold uppercase tracking-[-0.025em] text-zinc-950 dark:text-white sm:text-2xl">
                {catalogHeading}
              </h2>
              <p className="shrink-0 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500 tabular-nums dark:text-neutral-400">
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "Result" : "Results"}
              </p>
            </div>

            {/* Filter (mobile/tablet) + Sort Controls */}
            <div className="flex items-center justify-between gap-2.5 lg:justify-end">
              <button
                ref={filterTriggerRef}
                type="button"
                aria-expanded={mobileFiltersOpen}
                aria-controls="mobile-filter-drawer"
                onClick={() => setMobileFiltersOpen(true)}
                className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] transition-[color,background-color,border-color,transform] duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] dark:focus-visible:ring-[#03bf93] lg:hidden ${
                  activeFilterCount > 0
                    ? "border-[#027559] bg-[#027559]/10 text-[#027559] dark:border-[#03bf93] dark:bg-[#03bf93]/10 dark:text-[#03bf93]"
                    : "border-zinc-300 bg-transparent text-zinc-900 hover:border-zinc-500 dark:border-[#2a2a2a] dark:text-[#f5f5f5] dark:hover:border-zinc-500"
                }`}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="text-[#027559] dark:text-[#03bf93]"
                >
                  <path d="M4 6h16M7 12h10M10 18h4" />
                </svg>
                <span>Filter</span>
                {activeFilterCount > 0 ? (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#027559] px-1 font-sans text-[9px] font-bold leading-none text-white tabular-nums dark:bg-[#03bf93] dark:text-[#051410]">
                    {activeFilterCount}
                  </span>
                ) : null}
              </button>

              <label className="inline-flex items-center gap-2.5">
                <span className="hidden font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500 dark:text-neutral-400 sm:inline">
                  Sort
                </span>
                <span className="relative inline-flex items-center">
                  <select
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value as "featured" | "price-asc" | "price-desc")
                    }
                    aria-label="Sort products"
                    className="min-h-9 cursor-pointer appearance-none rounded-full border border-zinc-300 bg-transparent py-1.5 pl-4 pr-9 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-900 outline-none transition-colors hover:border-zinc-500 focus-visible:ring-2 focus-visible:ring-[#027559] dark:border-[#2a2a2a] dark:text-[#f5f5f5] dark:hover:border-zinc-500 dark:focus-visible:ring-[#03bf93]"
                  >
                    <option value="featured" className="bg-white text-zinc-950 dark:bg-[#0a0a0a] dark:text-white">
                      Most Popular
                    </option>
                    <option value="price-asc" className="bg-white text-zinc-950 dark:bg-[#0a0a0a] dark:text-white">
                      Price: Low to High
                    </option>
                    <option value="price-desc" className="bg-white text-zinc-950 dark:bg-[#0a0a0a] dark:text-white">
                      Price: High to Low
                    </option>
                  </select>
                  <StoreIcon
                    name="chevron-down"
                    size={13}
                    className="pointer-events-none absolute right-3 text-[#027559] dark:text-[#03bf93]"
                  />
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Sidebar + Full-Width Product Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[256px_minmax(0,1fr)] xl:gap-10">
          {/* Desktop Sticky Filter Sidebar */}
          <aside
            aria-label="Product filters"
            className="hidden lg:sticky lg:top-[88px] lg:block lg:self-start"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-[#1f1f1f]">
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-400">
                Filters
              </span>
              <button
                type="button"
                disabled={activeFilterCount === 0}
                onClick={clearAllFilters}
                className="cursor-pointer font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#027559] transition-opacity hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-35 dark:text-[#03bf93]"
              >
                Reset
              </button>
            </div>
            {renderFilterSections(true)}
          </aside>

          {/* Mobile / Tablet Slide-Over Filter Drawer */}
          <div
            id="mobile-filter-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Product filters"
            aria-hidden={!mobileFiltersOpen}
            className={`fixed inset-0 z-50 lg:hidden ${
              mobileFiltersOpen ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            <button
              type="button"
              aria-label="Close filters backdrop"
              tabIndex={mobileFiltersOpen ? 0 : -1}
              onClick={() => {
                setMobileFiltersOpen(false);
                filterTriggerRef.current?.focus();
              }}
              className={`absolute inset-0 bg-black/50 backdrop-blur-[4px] transition-opacity duration-[320ms] ease-out will-change-[opacity] motion-reduce:transition-none ${
                mobileFiltersOpen ? "opacity-100" : "opacity-0"
              }`}
            />

            <aside
              style={{
                transform: mobileFiltersOpen ? "translate3d(0, 0, 0)" : "translate3d(-100%, 0, 0)",
                visibility: mobileFiltersOpen ? "visible" : "hidden",
              }}
              className={`absolute inset-y-0 left-0 flex h-dvh w-[min(86vw,340px)] flex-col border-r border-zinc-200 bg-white shadow-2xl transition-[transform,opacity,visibility] duration-[380ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform motion-reduce:transition-none dark:border-[#1f1f1f] dark:bg-[#0a0a0a] ${
                mobileFiltersOpen ? "opacity-100" : "opacity-90"
              }`}
            >
              <div className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-[#1f1f1f]">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-extrabold uppercase tracking-[0.2em] text-zinc-950 dark:text-white">
                    Filters
                  </span>
                  {activeFilterCount > 0 ? (
                    <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#027559] px-1.5 font-sans text-[9.5px] font-bold leading-none text-white tabular-nums dark:bg-[#03bf93] dark:text-[#051410]">
                      {activeFilterCount}
                    </span>
                  ) : null}
                </div>
                <button
                  type="button"
                  aria-label="Close filters"
                  onClick={() => {
                    setMobileFiltersOpen(false);
                    filterTriggerRef.current?.focus();
                  }}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-zinc-300 text-zinc-900 transition-colors hover:border-zinc-950 dark:border-[#2a2a2a] dark:text-zinc-100 dark:hover:border-zinc-500"
                >
                  <StoreIcon name="close" size={15} />
                </button>
              </div>

              <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-1">
                {renderFilterSections(false)}
              </div>

              <div className="grid shrink-0 grid-cols-[auto_1fr] gap-2.5 border-t border-zinc-200 bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5 dark:border-[#1f1f1f] dark:bg-[#0a0a0a]">
                <button
                  type="button"
                  disabled={activeFilterCount === 0}
                  onClick={clearAllFilters}
                  className="flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-zinc-300 px-5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-900 transition-colors hover:border-zinc-950 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2a2a2a] dark:text-white dark:hover:border-zinc-500"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileFiltersOpen(false);
                    filterTriggerRef.current?.focus();
                  }}
                  className="flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-zinc-950 px-5 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-white transition-opacity hover:opacity-90 dark:bg-[#03bf93] dark:text-[#051410]"
                >
                  Show {filteredProducts.length}{" "}
                  {filteredProducts.length === 1 ? "Result" : "Results"}
                </button>
              </div>
            </aside>
          </div>

          {/* 3-Column Minimalist Product Grid */}
          <div id="new-arrivals">
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ShopProductCard
                    key={product.id}
                    product={product}
                    saved={wishlist.has(product.id)}
                    onToggleSaved={() => toggleWishlist(product.id)}
                    onQuickAdd={(size) => addToCart(product, size)}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center border border-zinc-200 bg-white/60 px-6 py-20 text-center dark:border-zinc-800 dark:bg-[#111111]">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  No pieces match your selected filters.
                </p>
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  Try widening the price range or clearing a filter.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-5 cursor-pointer rounded-full bg-zinc-950 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-85 dark:bg-white dark:text-zinc-950"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
