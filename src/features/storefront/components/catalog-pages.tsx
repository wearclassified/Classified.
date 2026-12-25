"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  formatBDT,
  storeCategories,
  storeProducts,
  type StoreProduct,
  type StoreSubcategory,
} from "../data/catalog";
import { EditorialShowcaseCard, EditorialShowcaseGrid } from "./category-section";
import { StoreIcon } from "./store-icon";
import { useStorefrontActions } from "./storefront-page-shell";

export function ShopPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");

  const activeCategory =
    selectedCategory === "all"
      ? null
      : (storeCategories.find((category) => category.id === selectedCategory) ?? null);

  let products =
    selectedCategory === "all"
      ? storeProducts
      : storeProducts.filter((product) => product.category === selectedCategory);

  if (sortBy === "price-asc") {
    products = [...products].sort((a, b) => (a.price ?? 99999) - (b.price ?? 99999));
  } else if (sortBy === "price-desc") {
    products = [...products].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  }

  const totalStylesCount = activeCategory
    ? (activeCategory.subcategories?.length ?? 0)
    : storeCategories.reduce((sum, category) => sum + (category.subcategories?.length ?? 0), 0);

  return (
    <div className="pb-12 sm:pb-16 lg:pb-20">
      <CollectionGraphicBanner
        title={activeCategory ? activeCategory.name : "Shop All"}
        stylesCount={totalStylesCount}
        itemsCount={products.length}
      />

      <div className="store-container">
        {/* Categories Filter + Sort */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-5 sm:py-6">
          <nav id="categories" aria-label="Filter by category" className="flex flex-wrap gap-2">
            <CategoryFilter active={selectedCategory === "all"} onClick={() => setSelectedCategory("all")}>
              All Pieces
            </CategoryFilter>
            {storeCategories.map((category) => (
              <CategoryFilter
                key={category.id}
                active={selectedCategory === category.id}
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.name}
              </CategoryFilter>
            ))}
          </nav>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "featured" | "price-asc" | "price-desc")}
            aria-label="Sort pieces"
            className="rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs uppercase tracking-wider text-zinc-900 outline-none focus:border-zinc-950 dark:border-zinc-700 dark:bg-[#111111] dark:text-white dark:focus:border-white"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        {/* Grid */}
        {products.length ? (
          <div id="new-arrivals">
            <CatalogGrid products={products} />
          </div>
        ) : (
          <div className="rounded-lg border border-zinc-200 px-5 py-16 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:text-[#aaa]">
            <p>No pieces currently in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Compact open-canvas editorial header displayed at the top of collection pages.
 */
function CollectionGraphicBanner({
  title,
  stylesCount,
  itemsCount,
}: {
  title: string;
  stylesCount: number;
  itemsCount: number;
}) {
  return (
    <header className="relative -mt-14 w-full overflow-hidden pt-[70px] lg:-mt-[72px] lg:pt-[90px]">
      {/* Subtle open-canvas emerald mist starting from top of navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_95%_at_72%_42%,rgba(2,117,89,0.09)_0%,rgba(2,117,89,0.03)_48%,transparent_78%)] dark:bg-[radial-gradient(ellipse_70%_95%_at_72%_42%,rgba(3,191,147,0.075)_0%,rgba(3,191,147,0.025)_48%,transparent_78%)]"
      />

      {/* Whisper-quiet architectural grid starting under navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(to_right,rgba(0,0,0,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.05)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_80%_90%_at_58%_46%,black_18%,transparent_86%)] dark:opacity-20 dark:[background-image:linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)]"
      />

      {/* Soft bottom dissolve into page background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-b from-transparent to-[#F6F5F2] dark:to-[#080808]"
      />

      <div className="store-container relative">
        {/* Subtle streetwear wireframe globe & target reticle */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 120"
          fill="none"
          className="pointer-events-none absolute right-[30%] top-[46%] hidden h-24 w-40 -translate-y-1/2 text-black/[0.08] dark:text-white/[0.08] sm:block lg:right-[28%]"
        >
          <circle cx="90" cy="60" r="38" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="90" cy="60" rx="18" ry="38" stroke="currentColor" strokeWidth="1" />
          <line x1="52" y1="60" x2="128" y2="60" stroke="currentColor" strokeWidth="1" />
          <line x1="56" y1="42" x2="124" y2="42" stroke="currentColor" strokeWidth="0.75" />
          <line x1="56" y1="78" x2="124" y2="78" stroke="currentColor" strokeWidth="0.75" />
          <path d="M90 12V24M90 96V108M42 60H54M126 60H138" stroke="#03bf93" strokeOpacity="0.45" strokeWidth="1.2" />
          <circle cx="90" cy="60" r="2.2" fill="#03bf93" fillOpacity="0.55" />
        </svg>

        {/* Clean Foreground Collection Heading + Inline Styles/Items Counts */}
        <div className="relative z-10 flex items-center justify-between gap-3 pb-2.5 pt-1 sm:pb-3 sm:pt-2">
          <h1 className="text-[1.18rem] font-extrabold uppercase leading-[0.95] tracking-[-0.045em] text-zinc-950 dark:text-white sm:text-4xl lg:text-[2.65rem]">
            {title}
          </h1>

          <div className="flex shrink-0 items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.08em] text-zinc-700 dark:text-zinc-300 sm:gap-4 sm:text-xs sm:tracking-[0.14em]">
            {stylesCount > 0 ? (
              <>
                <span className="inline-flex items-center gap-1 whitespace-nowrap sm:gap-1.5">
                  <StoreIcon name="grid" size={12} className="shrink-0 text-[#027559] dark:text-[#03bf93] sm:h-3.5 sm:w-3.5" />
                  <span>
                    {stylesCount} {stylesCount === 1 ? "Style" : "Styles"}
                  </span>
                </span>
                <span aria-hidden="true" className="h-3 w-px bg-black/15 dark:bg-white/15 sm:h-3.5" />
              </>
            ) : null}

            <span className="inline-flex items-center gap-1 whitespace-nowrap sm:gap-1.5">
              <StoreIcon name="tag" size={12} className="shrink-0 text-[#027559] dark:text-[#03bf93] sm:h-3.5 sm:w-3.5" />
              <span>
                {itemsCount} {itemsCount === 1 ? "Item" : "Items"}
              </span>
            </span>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="relative z-10 mt-1 h-px w-full bg-gradient-to-r from-[#027559]/25 via-black/10 to-transparent dark:from-[#03bf93]/20 dark:via-white/10 sm:mt-1.5"
        />
      </div>
    </header>
  );
}

function resolveSubcategoryTrail(
  subcategories: StoreSubcategory[],
  path: string[],
): StoreSubcategory[] {
  const trail: StoreSubcategory[] = [];
  let level = subcategories;
  for (const id of path) {
    const match = level.find((item) => item.id === id);
    if (!match) break;
    trail.push(match);
    level = match.subcategories ?? [];
  }
  return trail;
}

function collectSubcategoryIds(node: StoreSubcategory): string[] {
  const nested = node.subcategories?.flatMap(collectSubcategoryIds) ?? [];
  return [node.id, ...nested];
}

export function CollectionPage({ categoryId }: { categoryId: string }) {
  const [selectedPath, setSelectedPath] = useState<string[]>([]);
  const category = storeCategories.find((item) => item.id === categoryId);
  const categoryProducts = storeProducts.filter((product) => product.category === categoryId);
  if (!category) return null;

  const subcategories = category.subcategories ?? [];
  const trail = resolveSubcategoryTrail(subcategories, selectedPath);
  const activeSubcategory = trail.at(-1) ?? null;
  const parentName = trail.length > 1 ? trail[trail.length - 2].name : category.name;
  const currentCards = activeSubcategory ? (activeSubcategory.subcategories ?? []) : subcategories;
  const matchingIds = activeSubcategory ? collectSubcategoryIds(activeSubcategory) : [];
  const products = activeSubcategory
    ? categoryProducts.filter((product) => matchingIds.some((id) => product.subcategories?.includes(id)))
    : categoryProducts;

  const stepBack = () => setSelectedPath(trail.slice(0, -1).map((item) => item.id));
  const openSubcategory = (id: string) =>
    setSelectedPath([...trail.map((item) => item.id), id]);

  return (
    <div className="pb-12 sm:pb-16 lg:pb-20">
      <CollectionGraphicBanner
        title={activeSubcategory ? activeSubcategory.name : category.name}
        stylesCount={currentCards.length}
        itemsCount={products.length}
      />

      {/* Nested Full Style Cards or Filtered Catalog */}
      {currentCards.length ? (
        <>
          {activeSubcategory ? (
            <div className="mx-auto w-full px-2 pt-3 sm:px-6 sm:pt-4 lg:px-16">
              <button
                type="button"
                onClick={stepBack}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-800 transition-colors hover:border-zinc-950 hover:text-zinc-950 dark:border-white/15 dark:bg-white/10 dark:text-zinc-200 dark:hover:border-white/30 dark:hover:text-white"
              >
                <span aria-hidden="true">←</span>
                <span>{parentName}</span>
              </button>
            </div>
          ) : null}

          <EditorialShowcaseGrid
            ariaLabel={`${(activeSubcategory ?? category).name} styles`}
            className={activeSubcategory ? "pt-2.5 sm:pt-3" : "pt-2.5 sm:pt-3.5 lg:pt-4"}
          >
            {currentCards.map((subcategory, index) => (
              <EditorialShowcaseCard
                key={subcategory.id}
                onClick={() => openSubcategory(subcategory.id)}
                title={subcategory.name}
                image={subcategory.image}
                imageAlt={subcategory.imageAlt}
                imageClassName={subcategory.imageClassName}
                promoLabel="Flat 50% Off"
                allowTitleWrap
                loading={index < 4 ? "eager" : "lazy"}
                sizes="(max-width: 1023px) 49vw, 24vw"
              />
            ))}
          </EditorialShowcaseGrid>
        </>
      ) : (
        <div className="store-container pt-4 sm:pt-5">
          {activeSubcategory ? (
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={stepBack}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-800 transition-colors hover:border-zinc-950 hover:text-zinc-950 dark:border-white/15 dark:bg-white/10 dark:text-zinc-200 dark:hover:border-white/30 dark:hover:text-white"
              >
                <span aria-hidden="true">←</span>
                <span>{parentName}</span>
              </button>
            </div>
          ) : null}

          {products.length ? (
            <CatalogGrid products={products} />
          ) : (
            <div className="rounded-xl border border-zinc-200 bg-white px-5 py-14 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:bg-[#0b0b0b] dark:text-[#aaa]">
              <p>
                {activeSubcategory
                  ? `No pieces released under ${activeSubcategory.name} yet — next drop in preparation.`
                  : "This collection is currently being prepared for the next drop."}
              </p>
              {activeSubcategory ? (
                <button
                  type="button"
                  onClick={stepBack}
                  className="mt-4 rounded-full border border-zinc-300 bg-white px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-800 transition-colors hover:border-zinc-950 dark:border-white/15 dark:bg-white/10 dark:text-zinc-200"
                >
                  Back to {parentName}
                </button>
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ProductDetailsPage({ product }: { product: StoreProduct }) {
  const [size, setSize] = useState("M");
  const [activeTab, setActiveTab] = useState<"specs" | "packaging" | "care" | "shipping">("specs");
  const { addToCart } = useStorefrontActions();

  // Find related products
  const relatedProducts = storeProducts.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <div className="store-container pb-12 pt-10 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-16">
      {/* Breadcrumb */}
      <p className="mb-6 text-[10px] uppercase tracking-[0.2em] text-[#8f8f8f]">
        <Link href="/shop/" className="hover:text-white">Catalogue</Link>
        <span aria-hidden="true" className="mx-2 text-[#555]">/</span>
        <Link href={`/collections/${product.category}/`} className="capitalize hover:text-white">
          {product.category}
        </Link>
        <span aria-hidden="true" className="mx-2 text-[#555]">/</span>
        <span className="text-[#ccc]">{product.name}</span>
      </p>

      {/* Product Hero Grid */}
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Left: Product Imagery */}
        <div className="space-y-4">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-[#262626] bg-[#161616]">
            <Image
              src={product.image}
              alt={product.imageAlt}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover rounded-xl"
              priority
            />
            {product.label ? (
              <span className="absolute left-4 top-4 rounded-md bg-[#080808]/90 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-white">
                {product.label}
              </span>
            ) : null}
            {product.comingSoon ? (
              <span className="absolute left-4 top-4 rounded-md bg-[#080808]/90 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#aaa]">
                Coming Soon
              </span>
            ) : null}
          </div>

          {/* Model reference note */}
          {product.modelStats && (
            <p className="border-l border-[#0B6B57] pl-3 text-[11px] leading-5 text-[#888]">
              <strong className="text-white font-medium">Fit note:</strong> {product.modelStats}
            </p>
          )}
        </div>

        {/* Right: Product Info & Buy Box */}
        <section className="flex flex-col items-start">
          <p className="text-[10px] uppercase tracking-[0.25em] text-[#0B6B57]">
            {product.tagline ?? "Classified. Essential"}
          </p>
          <h1 className="mt-3 text-3xl font-bold uppercase tracking-tight text-white sm:text-5xl">
            {product.name}
          </h1>

          <p className="mt-4 text-xl font-semibold tracking-tight text-[#f5f5f5] sm:text-2xl">
            {product.comingSoon ? "Coming Soon" : formatBDT(product.price ?? 0)}
          </p>

          {/* Key Specs Pills */}
          <div className="mt-5 flex flex-wrap gap-2 text-[10px] font-mono uppercase text-[#bbb]">
            {product.gsm && (
              <span className="rounded-md border border-[#333] bg-[#121212] px-2.5 py-1">
                {product.gsm} GSM
              </span>
            )}
            {product.composition && (
              <span className="rounded-md border border-[#333] bg-[#121212] px-2.5 py-1">
                {product.composition}
              </span>
            )}
            {product.fit && (
              <span className="rounded-md border border-[#333] bg-[#121212] px-2.5 py-1">
                {product.fit}
              </span>
            )}
            <span className="rounded-md border border-[#333] bg-[#121212] px-2.5 py-1">
              Made in Bangladesh
            </span>
          </div>

          {/* Description */}
          <p className="mt-6 text-xs leading-6 text-[#aaa] sm:text-sm sm:leading-7">
            {product.description}
          </p>

          {/* Size Selector */}
          {!product.comingSoon && (
            <div className="mt-8 w-full border-t border-[#262626] pt-6">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#aaa]">
                  Select Size
                </span>
                <Link
                  href="/size-guide/"
                  className="text-[10px] uppercase tracking-wider text-[#0B6B57] underline hover:text-white"
                >
                  Size Guide &amp; Measurements
                </Link>
              </div>

              <div className="mt-3 flex flex-wrap gap-2.5">
                {["S", "M", "L", "XL"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={size === item}
                    onClick={() => setSize(item)}
                    className={`min-h-11 min-w-14 rounded-md border px-4 font-mono text-xs uppercase tracking-wider transition-colors ${
                      size === item
                        ? "border-white bg-white text-black font-bold"
                        : "border-[#333] bg-[#101010] text-[#ccc] hover:border-white hover:text-white"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-7 w-full space-y-3">
            <button
              type="button"
              disabled={product.comingSoon || !size}
              onClick={() => addToCart(product, size)}
              className="store-button-primary min-h-12 w-full justify-center disabled:cursor-not-allowed disabled:opacity-40"
            >
              {product.comingSoon ? "Drop Coming Soon" : `Add to Bag · ${size}`}
              {!product.comingSoon && <StoreIcon name="bag" size={17} />}
            </button>

            <p className="text-center text-[10px] text-[#777]">
              Free delivery inside Dhaka on orders above ৳5,000 · 7-day hassle-free exchange
            </p>
          </div>

          {/* Interactive Information Tabs */}
          <div className="mt-10 w-full border-t border-[#262626] pt-6">
            <div className="flex flex-wrap gap-2 border-b border-[#222] pb-3 text-xs">
              {(
                [
                  { id: "specs", label: "Specifications" },
                  { id: "packaging", label: "Unboxing" },
                  { id: "care", label: "Garment Care" },
                  { id: "shipping", label: "Shipping" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-8 px-3 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                    activeTab === tab.id
                      ? "border-b-2 border-white text-white font-bold"
                      : "text-[#777] hover:text-[#bbb]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="py-4 text-xs leading-6 text-[#aaa]">
              {activeTab === "specs" && (
                <ul className="space-y-2">
                  {product.specs?.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#0B6B57] font-bold">―</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {activeTab === "packaging" && (
                <p>
                  Delivered in our signature Classified matte black magnetic rigid box, wrapped in 70×90cm custom repeat pattern tissue paper, complete with certified 100% cotton hangtag and individual edition number card.
                </p>
              )}

              {activeTab === "care" && (
                <ul className="space-y-2">
                  {product.care?.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#0B6B57] font-bold">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {activeTab === "shipping" && (
                <p>
                  Dhaka delivery within 24–48 hours (৳100 flat). Nationwide courier across Bangladesh within 2–4 business days (৳150 flat). Cash on Delivery, bKash, and cards accepted. 7-day doorstep size swap available.
                </p>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Complete The Look / Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-10 border-t border-[#262626] pt-10 sm:mt-14 sm:pt-14 lg:mt-16 lg:pt-16">
          <p className="text-[10px] uppercase tracking-[0.25em] text-[#888]">Styling Direction</p>
          <h2 className="mt-2 text-2xl font-bold uppercase tracking-tight text-white">
            Complete The Look
          </h2>
          <div className="mt-8">
            <CatalogGrid products={relatedProducts} />
          </div>
        </div>
      )}
    </div>
  );
}

function CatalogGrid({ products }: { products: StoreProduct[] }) {
  const [wishlist, setWishlist] = useState<Set<string>>(() => new Set());

  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4 lg:gap-8">
      {products.map((product) => (
        <CatalogCard
          key={product.id}
          product={product}
          saved={wishlist.has(product.id)}
          onToggleSaved={() =>
            setWishlist((current) => {
              const next = new Set(current);
              if (next.has(product.id)) next.delete(product.id);
              else next.add(product.id);
              return next;
            })
          }
        />
      ))}
    </div>
  );
}

function CatalogCard({
  product,
  saved,
  onToggleSaved,
}: {
  product: StoreProduct;
  saved: boolean;
  onToggleSaved: () => void;
}) {
  return (
    <article className="group min-w-0">
      <Link
        href={`/product/${product.id}/`}
        className="store-product-image relative block aspect-[4/5] overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-[#222] dark:bg-[#161616]"
      >
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          unoptimized
          sizes="(max-width: 639px) 48vw, (max-width: 1023px) 32vw, 25vw"
          className="rounded-lg object-cover transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.035]"
        />
        <span className="absolute inset-0 rounded-lg bg-gradient-to-t from-black/30 via-transparent to-transparent" />
        {product.label ? (
          <span className="absolute left-2.5 top-2.5 rounded-sm bg-white px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.14em] text-black">
            {product.label}
          </span>
        ) : null}
        {product.comingSoon ? (
          <span className="absolute bottom-2.5 left-2.5 rounded-sm bg-black/80 px-2 py-1 text-[8px] uppercase tracking-[0.13em] text-[#bbb]">
            Coming soon
          </span>
        ) : null}
      </Link>
      <div className="mt-3 flex items-start justify-between gap-2">
        <Link href={`/product/${product.id}/`} className="min-w-0">
          <span className="block truncate text-[10px] font-bold uppercase tracking-[0.08em] text-zinc-950 dark:text-white sm:text-xs">
            {product.name}
          </span>
          <span className="mt-1 block font-mono text-[11px] text-zinc-600 dark:text-[#a3a3a3] sm:text-xs">
            {product.comingSoon ? "Coming Soon" : formatBDT(product.price ?? 0)}
          </span>
        </Link>
        <button
          type="button"
          onClick={onToggleSaved}
          aria-pressed={saved}
          aria-label={`${saved ? "Remove" : "Save"} ${product.name}`}
          className="-mr-2 -mt-1 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-700 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
        >
          <StoreIcon name="heart" size={17} className={saved ? "fill-zinc-950 dark:fill-white" : ""} />
        </button>
      </div>
    </article>
  );
}

function CategoryFilter({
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
      className={`min-h-10 cursor-pointer rounded-full px-4 text-[10px] font-medium uppercase tracking-[0.14em] transition-colors ${
        active
          ? "bg-zinc-950 font-semibold text-white dark:bg-[#f5f5f5] dark:text-[#080808]"
          : "border border-zinc-300 bg-white/80 text-zinc-700 hover:border-zinc-950 hover:text-zinc-950 dark:border-white/15 dark:bg-white/10 dark:text-zinc-300 dark:hover:border-white/30 dark:hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}
