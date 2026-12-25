"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { formatCurrencyPrice, useCurrency } from "../currency";
import {
  getDiscountPercent,
  storeProducts,
  type StoreProduct,
} from "../data/catalog";
import { directoryCategories } from "../data/category-directory";
import { StoreIcon } from "./store-icon";
import { useStorefrontActions } from "./storefront-page-shell";

const MAX_PRICE_CAP = 5500;
const MIN_PRICE_FLOOR = 0;

const GSM_OPTIONS = [280, 320, 460, 480] as const;

type ProductDirectoryMeta = {
  categories: string[];
  subcategories: string[];
};

const PRODUCT_DIRECTORY_MAP: Record<string, ProductDirectoryMeta> = {
  "core-oversized-tee": {
    categories: ["upperwear"],
    subcategories: ["t-shirts"],
  },
  "acid-wash-oversized-tee": {
    categories: ["upperwear"],
    subcategories: ["t-shirts"],
  },
  "signature-hoodie": {
    categories: ["warmwear"],
    subcategories: ["hoodies"],
  },
  "heavyweight-zip-hoodie": {
    categories: ["warmwear", "outerwear"],
    subcategories: ["hoodies", "jackets"],
  },
  "utility-cargo-pant": {
    categories: ["bottomwear"],
    subcategories: ["cargo-pants"],
  },
  "classified-beanie": {
    categories: ["add-ons"],
    subcategories: ["headwear", "keychains"],
  },
};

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
    <div className="border-b border-zinc-200 py-4 dark:border-zinc-800/90">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between text-left text-[11.5px] font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
      >
        <span>{title}</span>
        <StoreIcon
          name={open ? "chevron-down" : "chevron-up"}
          size={13}
          className="text-zinc-500 dark:text-zinc-500"
        />
      </button>
      {open ? <div className="mt-3">{children}</div> : null}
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
      className={`cursor-pointer rounded-full border px-2.5 py-1 text-[10.5px] font-medium leading-tight transition-colors ${
        active
          ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
          : "border-zinc-200 bg-zinc-100 text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#171717] dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function toggleInList<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

const QUICK_SIZES = ["S", "M", "L", "XL"] as const;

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
  const discountPercent = getDiscountPercent(product.price, product.originalPrice);
  const badgeLabel = product.dropBadge ?? (product.comingSoon ? "Coming Soon" : product.label);

  return (
    <article className="card-green-hover group flex min-w-0 flex-col overflow-hidden rounded-xl border border-zinc-200/90 !bg-transparent transition-colors duration-300 dark:border-[#222222] dark:!bg-transparent">
      {/* Framed Product Media */}
      <div className="p-1.5 pb-0 sm:p-2.5 sm:pb-0">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-zinc-100 dark:bg-[#161616]">
          <Link href={`/product/${product.id}/`} className="relative block h-full w-full">
            <img
              src={product.image}
              srcSet={
                product.image.endsWith(".webp") && !product.image.includes("?")
                  ? `${product.image.replace(/\.webp$/, "-300.webp")} 300w, ${product.image.replace(/\.webp$/, "-420.webp")} 420w, ${product.image} 720w`
                  : undefined
              }
              sizes="(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 22vw"
              alt={product.imageAlt}
              loading="lazy"
              decoding="async"
              className={`absolute inset-0 h-full w-full rounded-lg object-cover transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none group-hover:scale-[1.035] ${
                product.hoverImage ? "group-hover:opacity-0" : ""
              }`}
            />
            {product.hoverImage ? (
              <img
                src={product.hoverImage}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none absolute inset-0 h-full w-full rounded-lg object-cover opacity-0 transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none group-hover:scale-[1.035] group-hover:opacity-100"
              />
            ) : null}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-t from-black/25 via-transparent to-black/10"
            />
          </Link>

          {badgeLabel ? (
            <span className="pointer-events-none absolute left-1.5 top-1.5 rounded-full border border-white/15 !bg-black/75 px-2 py-0.5 font-mono text-[7.5px] font-medium uppercase leading-none tracking-[0.14em] !text-white backdrop-blur-sm sm:left-2.5 sm:top-2.5 sm:px-2.5 sm:py-1 sm:text-[9px] sm:tracking-[0.16em]">
              {badgeLabel}
            </span>
          ) : null}

          <button
            type="button"
            onClick={onToggleSaved}
            aria-pressed={saved}
            aria-label={`${saved ? "Remove" : "Save"} ${product.name} ${saved ? "from" : "to"} wishlist`}
            className={`absolute right-1.5 top-1.5 z-10 -m-1.5 inline-flex cursor-pointer items-center justify-center p-1.5 transition-transform duration-200 hover:scale-110 active:scale-95 hover:text-white sm:right-2.5 sm:top-2.5 ${
              saved ? "text-[#03bf93]" : "text-white/95"
            }`}
          >
            <StoreIcon
              name="heart"
              size={24}
              className={`h-4 w-4 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] sm:h-6 sm:w-6 ${
                saved ? "fill-[#03bf93]" : ""
              }`}
            />
          </button>

          {!product.comingSoon ? (
            <div
              aria-label={`Quick add size for ${product.name}`}
              className="absolute inset-x-1.5 bottom-1.5 z-10 hidden translate-y-2 items-center justify-between gap-1 rounded-md border border-white/15 !bg-black/75 p-1 opacity-0 backdrop-blur-md transition-[opacity,transform] duration-250 ease-out group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none sm:inset-x-2 sm:bottom-2 sm:flex"
            >
              {QUICK_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => onQuickAdd(size)}
                  aria-label={`Add ${product.name} size ${size} to cart`}
                  className="flex-1 cursor-pointer rounded py-1.5 font-mono text-[10px] font-semibold uppercase leading-none tracking-[0.08em] !text-white transition-colors hover:!bg-[#03bf93] hover:!text-[#051410]"
                >
                  {size}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {/* Product Details */}
      <Link
        href={`/product/${product.id}/`}
        className="flex flex-1 flex-col px-2.5 pb-3 pt-2.5 sm:px-4 sm:pb-4 sm:pt-3.5"
      >
        <h3 className="truncate text-[11px] font-bold uppercase leading-tight tracking-[0.05em] text-zinc-900 dark:text-[#f5f5f5] sm:text-[14px] sm:tracking-[0.06em]">
          {product.name}
        </h3>
        <p className="mt-0.5 truncate font-mono text-[8.5px] uppercase tracking-[0.09em] text-zinc-500 dark:text-[#8a8a8a] sm:mt-1 sm:text-[10px] sm:tracking-[0.1em]">
          {product.categoryLabel ?? product.tagline ?? "Streetwear Essential"}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-1.5 gap-y-1 pt-2 sm:gap-x-2 sm:gap-y-1.5 sm:pt-3">
          {product.comingSoon ? (
            <>
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-600 dark:text-[#b8b8b8] sm:text-[12px] sm:tracking-[0.1em]">
                Coming Soon
              </span>
              <span className="rounded-full border border-zinc-300 bg-zinc-100 px-1.5 py-0.5 font-mono text-[7.5px] font-medium uppercase leading-none tracking-[0.1em] text-zinc-500 dark:border-[#2e2e2e] dark:bg-[#141414] dark:text-[#8f8f8f] sm:px-2 sm:text-[9px] sm:tracking-[0.12em]">
                Drop 01
              </span>
            </>
          ) : (
            <>
              <span className="text-[11.5px] font-semibold tracking-[-0.01em] text-zinc-900 tabular-nums dark:text-white sm:text-[14.5px]">
                {formatCurrencyPrice(product.price ?? 0, currency)}
              </span>
              {product.originalPrice ? (
                <span className="text-[9.5px] font-normal text-zinc-400 line-through tabular-nums dark:text-[#666666] sm:text-[12px]">
                  {formatCurrencyPrice(product.originalPrice, currency)}
                </span>
              ) : null}
              {discountPercent ? (
                <span className="rounded-full border border-[#03bf93]/35 bg-[#03bf93]/10 px-1.5 py-0.5 font-mono text-[7.5px] font-semibold uppercase leading-none tracking-[0.1em] text-[#027559] dark:border-[#03bf93]/30 dark:text-[#03bf93] sm:px-2 sm:text-[9px] sm:tracking-[0.12em]">
                  {discountPercent}% OFF
                </span>
              ) : null}
            </>
          )}
        </div>
      </Link>

      {/* Full-Width Bottom Action */}
      <div className="border-t border-zinc-200 dark:border-[#262626]">
        {product.comingSoon ? (
          <Link
            href={`/product/${product.id}/`}
            className="flex min-h-9 w-full items-center justify-center text-[9.5px] font-semibold uppercase tracking-[0.14em] text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-[#9a9a9a] dark:hover:bg-white/5 dark:hover:text-white sm:min-h-11 sm:text-[10.5px] sm:tracking-[0.18em]"
          >
            Coming Soon
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => onQuickAdd("M")}
            className="flex min-h-9 w-full cursor-pointer items-center justify-center text-[9.5px] font-semibold uppercase tracking-[0.14em] text-zinc-900 transition-colors hover:bg-[#03bf93] hover:text-[#051410] dark:text-[#f5f5f5] dark:hover:bg-[#f5f5f5] dark:hover:text-[#080808] sm:min-h-11 sm:text-[10.5px] sm:tracking-[0.18em]"
          >
            Add to Cart
          </button>
        )}
      </div>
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
  const [wishlist, setWishlist] = useState<Set<string>>(() => new Set());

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

  const toggleSubcategory = (subcategoryId: string) => {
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

  const visibleCategoryGroups = useMemo(
    () =>
      selectedCategories.length > 0
        ? directoryCategories.filter((cat) => selectedCategories.includes(cat.id))
        : directoryCategories,
    [selectedCategories],
  );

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
      const meta = PRODUCT_DIRECTORY_MAP[product.id];
      const productCats = meta?.categories ?? [];
      const productSubs = meta?.subcategories ?? [];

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

  const toggleWishlist = (productId: string) => {
    setWishlist((current) => {
      const next = new Set(current);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
  };

  const rangeMinLabel = formatCurrencyPrice(MIN_PRICE_FLOOR, currency);
  const rangeMaxLabel = formatCurrencyPrice(
    pricePreset === "4600-plus" ? MAX_PRICE_CAP : maxPrice,
    currency,
  );

  return (
    <div className="bg-[#F6F5F2] pb-14 text-zinc-950 transition-colors dark:bg-[#080808] dark:text-[#f5f5f5] sm:pb-20">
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
        {/* Top Meta Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
          <h2 className="text-xl font-semibold tracking-[-0.025em] text-zinc-950 dark:text-white sm:text-2xl">
            {catalogHeading}
          </h2>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
            <button
              type="button"
              aria-expanded={mobileFiltersOpen}
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-[11px] font-medium text-zinc-800 dark:border-zinc-700 dark:bg-[#141414] dark:text-zinc-200 lg:hidden"
            >
              <span>Filter</span>
              {activeFilterCount > 0 ? (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-zinc-950 px-1 text-[9px] font-bold text-white dark:bg-white dark:text-zinc-950">
                  {activeFilterCount}
                </span>
              ) : null}
            </button>

            <p className="text-[11px] text-zinc-600 tabular-nums dark:text-zinc-400 sm:text-xs">
              Showing {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "Result" : "Results"}
            </p>

            <label className="inline-flex items-center gap-2 text-[11px] text-zinc-600 dark:text-zinc-400 sm:text-xs">
              <span className="hidden sm:inline">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "featured" | "price-asc" | "price-desc")
                }
                aria-label="Sort products"
                className="cursor-pointer rounded-full border border-transparent bg-zinc-600 px-3 py-1.5 text-[11px] font-medium text-white outline-none transition-colors hover:bg-zinc-700 focus:ring-2 focus:ring-zinc-400 dark:bg-zinc-200 dark:text-zinc-950 dark:hover:bg-white"
              >
                <option value="featured">Most Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </label>
          </div>
        </div>

        {/* Sidebar + Full-Width Product Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[256px_minmax(0,1fr)] xl:gap-10">
          {/* Filter Sidebar */}
          <aside
            aria-label="Product filters"
            className={`${
              mobileFiltersOpen ? "block" : "hidden"
            } lg:sticky lg:top-[88px] lg:block lg:self-start`}
          >
            <div className="flex items-center justify-between pb-1">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Filter</span>
              {activeFilterCount > 0 ? (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="cursor-pointer text-[11px] font-medium text-[#027559] underline-offset-2 hover:underline dark:text-[#03bf93]"
                >
                  Clear all
                </button>
              ) : null}
            </div>

            <FilterSection title="By Category">
              <div className="flex flex-wrap gap-1.5">
                {directoryCategories.map((category) => (
                  <FilterChip
                    key={category.id}
                    active={selectedCategories.includes(category.id)}
                    onClick={() => toggleCategory(category.id)}
                  >
                    {category.name}
                  </FilterChip>
                ))}
              </div>
            </FilterSection>

            <FilterSection
              key={`subcats-${selectedCategories.length > 0 ? "open" : "idle"}`}
              title="Subcategory"
              defaultOpen={selectedCategories.length > 0 || selectedSubcategories.length > 0}
            >
              {selectedCategories.length === 1 ? (
                <div className="flex flex-wrap gap-1.5">
                  {visibleCategoryGroups[0]?.subcategories.map((sub) => (
                    <FilterChip
                      key={sub.id}
                      active={selectedSubcategories.includes(sub.id)}
                      onClick={() => toggleSubcategory(sub.id)}
                    >
                      {sub.name}
                    </FilterChip>
                  ))}
                </div>
              ) : (
                <div className="scrollbar-hide max-h-64 space-y-3 overflow-y-auto pr-1">
                  {visibleCategoryGroups.map((cat) => (
                    <div key={cat.id}>
                      <p className="mb-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-500">
                        {cat.name}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {cat.subcategories.map((sub) => (
                          <FilterChip
                            key={sub.id}
                            active={selectedSubcategories.includes(sub.id)}
                            onClick={() => toggleSubcategory(sub.id)}
                          >
                            {sub.name}
                          </FilterChip>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </FilterSection>

            <FilterSection title="Price Range">
              <p className="text-[11px] font-medium text-zinc-800 tabular-nums dark:text-zinc-200">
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
                className="mt-3 h-1 w-full cursor-pointer appearance-none rounded-full bg-zinc-300 accent-zinc-950 dark:bg-zinc-700 dark:accent-white"
              />

              <p className="mt-3 text-[10.5px] text-zinc-500 dark:text-zinc-400">Quick Picks</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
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
          </aside>

          {/* 3-Column Minimalist Product Grid */}
          <div id="new-arrivals">
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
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
