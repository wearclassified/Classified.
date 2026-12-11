"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { CategorySection } from "./category-section";
import { FeaturedCollection } from "./featured-collection";
import { HeroSection } from "./hero-section";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { SectionReveal } from "./section-reveal";
import { StorefrontHeader } from "./storefront-header";
import type { CartLine } from "./storefront-overlays";
import { filterStoreProducts, storeProducts, type StoreProduct } from "../data/catalog";

const LatestDropsSection = dynamic(() =>
  import("./latest-drops-section").then((m) => m.LatestDropsSection),
);
const EditorialShowcaseSection = dynamic(
  () => import("./editorial-showcase-section").then((m) => m.EditorialShowcaseSection),
  {
    ssr: false,
    loading: () => <div className="h-[460px] bg-[#080808] sm:h-[580px]" aria-hidden="true" />,
  },
);
const BrandManifesto = dynamic(() =>
  import("./brand-manifesto").then((m) => m.BrandManifesto),
);
const MembershipSection = dynamic(() =>
  import("./membership-section").then((m) => m.MembershipSection),
);
const StorefrontFooter = dynamic(() =>
  import("./storefront-footer").then((m) => m.StorefrontFooter),
);

const CartDrawer = dynamic(() => import("./storefront-overlays").then((m) => m.CartDrawer), {
  ssr: false,
});
const QuickView = dynamic(() => import("./storefront-overlays").then((m) => m.QuickView), {
  ssr: false,
});

export function StorefrontHome() {
  const [wishlist, setWishlist] = useState<Set<string>>(() => new Set());
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<StoreProduct | null>(null);
  const [cartLines, setCartLines] = useState<CartLine[]>([]);
  const [announcement, setAnnouncement] = useState("");

  const visibleProducts = useMemo(
    () =>
      showWishlistOnly
        ? storeProducts.filter((product) => wishlist.has(product.id))
        : storeProducts,
    [showWishlistOnly, wishlist],
  );
  const searchResults = useMemo(() => filterStoreProducts(searchQuery), [searchQuery]);
  const cartCount = cartLines.reduce((count, line) => count + line.quantity, 0);
  const categoryTitle = null;

  function openSearch() {
    setCartOpen(false);
    setQuickViewProduct(null);
    setSearchOpen(true);
    setSearchQuery("");
  }

  function openCart() {
    setSearchOpen(false);
    setQuickViewProduct(null);
    setCartOpen(true);
  }

  function toggleWishlist(productId: string) {
    const isSaved = wishlist.has(productId);
    setWishlist((current) => {
      const next = new Set(current);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
    setAnnouncement(isSaved ? "Removed from saved pieces." : "Added to saved pieces.");
  }

  function addToCart(product: StoreProduct, size: string) {
    if (product.comingSoon) {
      setAnnouncement(`${product.name} is coming soon and is not orderable.`);
      return;
    }

    setCartLines((current) => {
      const existing = current.find((line) => line.product.id === product.id && line.size === size);
      if (existing) {
        return current.map((line) =>
          line.product.id === product.id && line.size === size
            ? { ...line, quantity: line.quantity + 1 }
            : line,
        );
      }
      return [...current, { product, size, quantity: 1 }];
    });
    setAnnouncement(`${product.name}, size ${size}, added to your preview bag.`);
    setQuickViewProduct(null);
    setCartOpen(true);
  }

  function changeCartQuantity(productId: string, size: string, change: number) {
    setCartLines((current) =>
      current
        .map((line) =>
          line.product.id === productId && line.size === size
            ? { ...line, quantity: line.quantity + change }
            : line,
        )
        .filter((line) => line.quantity > 0),
    );
  }

  function showSavedPieces() {
    setShowWishlistOnly((current) => !current);
    document.getElementById("featured")?.scrollIntoView({ behavior: "smooth" });
  }

  function showAllProducts() {
    setShowWishlistOnly(false);
  }

  return (
    <div className="storefront-shell min-h-dvh bg-[#080808] text-[#f5f5f5]">
      <StorefrontHeader
        cartCount={cartCount}
        searchOpen={searchOpen}
        searchQuery={searchQuery}
        searchResults={searchResults}
        onCart={openCart}
        onSearch={openSearch}
        onSearchQueryChange={setSearchQuery}
        onSearchClose={() => setSearchOpen(false)}
        onQuickView={(product) => {
          setSearchOpen(false);
          setQuickViewProduct(product);
        }}
      />
      <main className="pb-16 lg:pb-0">
        <HeroSection />
        <SectionReveal delayMs={80}>
          <CategorySection />
        </SectionReveal>
        <SectionReveal delayMs={40}>
          <LatestDropsSection
            products={storeProducts}
            wishlist={wishlist}
            onWishlistToggle={toggleWishlist}
            onAddToCart={addToCart}
          />
        </SectionReveal>
        <EditorialShowcaseSection />
        <SectionReveal delayMs={40}>
          <FeaturedCollection
            products={visibleProducts}
            wishlist={wishlist}
            showWishlistOnly={showWishlistOnly}
            categoryTitle={categoryTitle}
            onWishlistToggle={toggleWishlist}
            onQuickView={setQuickViewProduct}
            onShowAll={showAllProducts}
          />
        </SectionReveal>
        <SectionReveal delayMs={40}>
          <BrandManifesto />
        </SectionReveal>
        <SectionReveal delayMs={40}>
          <MembershipSection />
        </SectionReveal>
      </main>
      <SectionReveal delayMs={20}>
        <StorefrontFooter />
      </SectionReveal>
      <MobileBottomNav
        wishlistCount={wishlist.size}
        showWishlistOnly={showWishlistOnly}
        cartCount={cartCount}
        onWishlist={showSavedPieces}
        onCart={openCart}
      />
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>

      {cartOpen ? (
        <CartDrawer
          lines={cartLines}
          onClose={() => setCartOpen(false)}
          onQuantityChange={changeCartQuantity}
        />
      ) : null}
      {quickViewProduct ? (
        <QuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={addToCart}
        />
      ) : null}
    </div>
  );
}
