"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  CartDrawer,
  QuickView,
} from "./storefront-overlays";
import { useStorefrontCart } from "../hooks/use-storefront-cart";
import { StorefrontFooter } from "./storefront-footer";
import { StorefrontHeader } from "./storefront-header";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { SectionReveal } from "./section-reveal";
import { filterStoreProducts, type StoreProduct } from "../data/catalog";

type StorefrontActions = {
  addToCart: (product: StoreProduct, size: string) => void;
};

const StorefrontActionsContext = createContext<StorefrontActions | null>(null);

export function useStorefrontActions() {
  const actions = useContext(StorefrontActionsContext);
  if (!actions) {
    throw new Error("useStorefrontActions must be used within StorefrontPageShell.");
  }
  return actions;
}

export function StorefrontPageShell({
  children,
  hideFooter = false,
}: {
  children: ReactNode;
  hideFooter?: boolean;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<StoreProduct | null>(null);
  const { cartLines, cartCount, addItem, changeQuantity, removeItem, clearCart } = useStorefrontCart();
  const [announcement, setAnnouncement] = useState("");

  const searchResults = useMemo(() => filterStoreProducts(searchQuery), [searchQuery]);

  const addToCart = useCallback(
    (product: StoreProduct, size: string) => {
      if (product.comingSoon) {
        setAnnouncement(`${product.name} is coming soon and is not orderable.`);
        return;
      }

      addItem(product, size);
      setAnnouncement(`${product.name}, size ${size}, added to your preview bag.`);
      setQuickViewProduct(null);
      setCartOpen(true);
    },
    [addItem],
  );

  function changeCartQuantity(productId: string, size: string, change: number) {
    changeQuantity(productId, size, change);
  }

  const actions = useMemo(() => ({ addToCart }), [addToCart]);

  return (
    <StorefrontActionsContext.Provider value={actions}>
      <div className="storefront-shell min-h-dvh bg-[#080808] text-[#f5f5f5]">
        <StorefrontHeader
          cartCount={cartCount}
          searchOpen={searchOpen}
          searchQuery={searchQuery}
          searchResults={searchResults}
          onCart={() => {
            setSearchOpen(false);
            setCartOpen(true);
          }}
          onSearch={() => {
            setCartOpen(false);
            setSearchQuery("");
            setSearchOpen(true);
          }}
          onSearchQueryChange={setSearchQuery}
          onSearchClose={() => setSearchOpen(false)}
          onQuickView={(product) => {
            setSearchOpen(false);
            setQuickViewProduct(product);
          }}
        />
        <main className="min-h-[65vh] pb-[calc(88px+env(safe-area-inset-bottom))] pt-14 lg:pb-0 lg:pt-[72px]">
          {children}
        </main>
        {!hideFooter ? (
          <div className="hidden lg:block">
            <SectionReveal delayMs={40}>
              <StorefrontFooter hasMobileBottomNav={false} />
            </SectionReveal>
          </div>
        ) : null}
        <MobileBottomNav
          cartCount={cartCount}
          cartOpen={cartOpen}
          onCart={() => {
            setSearchOpen(false);
            setCartOpen(true);
          }}
        />
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>

        {cartOpen ? (
          <CartDrawer
            lines={cartLines}
            onClose={() => setCartOpen(false)}
            onQuantityChange={changeCartQuantity}
            onRemoveItem={removeItem}
            onClearCart={clearCart}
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
    </StorefrontActionsContext.Provider>
  );
}
