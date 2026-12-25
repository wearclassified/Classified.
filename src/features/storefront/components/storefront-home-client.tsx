"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, type ReactNode } from "react";
import { filterHomeProducts, homeProducts, type StoreProduct } from "../data/home-catalog";
import { LatestDropsSection } from "./latest-drops-section";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { SectionReveal } from "./section-reveal";
import { StorefrontHeader } from "./storefront-header";
import type { CartLine } from "./storefront-overlays";

const CartDrawer = dynamic(() => import("./storefront-overlays").then((m) => m.CartDrawer), {
  ssr: false,
});
const QuickView = dynamic(() => import("./storefront-overlays").then((m) => m.QuickView), {
  ssr: false,
});

type StorefrontHomeClientProps = {
  heroAndCategories: ReactNode;
  belowDrops: ReactNode;
  footer: ReactNode;
};

/**
 * Interactive client shell holding cart, wishlist, search, and quick-view state
 * while letting server-rendered sections (CategorySection, StorefrontFooter)
 * skip client JS bundling and hydration.
 */
export function StorefrontHomeClient({
  heroAndCategories,
  belowDrops,
  footer,
}: StorefrontHomeClientProps) {
  const [wishlist, setWishlist] = useState<Set<string>>(() => new Set());
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<StoreProduct | null>(null);
  const [cartLines, setCartLines] = useState<CartLine[]>([]);
  const [announcement, setAnnouncement] = useState("");

  const searchResults = useMemo(() => filterHomeProducts(searchQuery), [searchQuery]);
  const cartCount = cartLines.reduce((count, line) => count + line.quantity, 0);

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
    document.getElementById("latest-drops")?.scrollIntoView({ behavior: "smooth" });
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
      <main>
        {heroAndCategories}
        <SectionReveal delayMs={40}>
          <LatestDropsSection
            products={homeProducts}
            wishlist={wishlist}
            onWishlistToggle={toggleWishlist}
            onAddToCart={addToCart}
          />
        </SectionReveal>
        {belowDrops}
      </main>
      {footer}
      <MobileBottomNav
        wishlistCount={wishlist.size}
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
