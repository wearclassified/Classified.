"use client";

import { useCallback, useEffect, useState } from "react";
import type { StoreProduct } from "../data/catalog";
import type { CartLine } from "../components/storefront-overlays";

const CART_STORAGE_KEY = "classified.cart.v1";
const CART_CHANGE_EVENT = "classified-cart-change";

function isValidCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<CartLine>;
  return (
    Boolean(candidate.product) &&
    typeof candidate.product === "object" &&
    typeof candidate.product?.id === "string" &&
    typeof candidate.size === "string" &&
    typeof candidate.quantity === "number" &&
    candidate.quantity > 0
  );
}

function readStoredCart(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidCartLine);
  } catch {
    return [];
  }
}

function writeStoredCart(lines: CartLine[]) {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
    queueMicrotask(() => {
      window.dispatchEvent(new Event(CART_CHANGE_EVENT));
    });
  } catch {
    // Ignore storage quota or private-browsing failures
  }
}

/**
 * Shared client-side cart hook backed by localStorage so bag count and items
 * persist cleanly across route changes while remaining SSR-safe.
 */
export function useStorefrontCart() {
  const [cartLines, setCartLines] = useState<CartLine[]>([]);

  useEffect(() => {
    const hydrate = () => setCartLines(readStoredCart());
    hydrate();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) {
        hydrate();
      }
    };
    const handleChange = () => hydrate();
    window.addEventListener("storage", handleStorage);
    window.addEventListener(CART_CHANGE_EVENT, handleChange);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(CART_CHANGE_EVENT, handleChange);
    };
  }, []);

  const addItem = useCallback((product: StoreProduct, size: string) => {
    setCartLines((current) => {
      const existing = current.find((line) => line.product.id === product.id && line.size === size);
      const next = existing
        ? current.map((line) =>
            line.product.id === product.id && line.size === size
              ? { ...line, quantity: line.quantity + 1 }
              : line,
          )
        : [...current, { product, size, quantity: 1 }];
      writeStoredCart(next);
      return next;
    });
  }, []);

  const changeQuantity = useCallback((productId: string, size: string, change: number) => {
    setCartLines((current) => {
      const next = current
        .map((line) =>
          line.product.id === productId && line.size === size
            ? { ...line, quantity: line.quantity + change }
            : line,
        )
        .filter((line) => line.quantity > 0);
      writeStoredCart(next);
      return next;
    });
  }, []);

  const removeItem = useCallback((productId: string, size: string) => {
    setCartLines((current) => {
      const next = current.filter(
        (line) => !(line.product.id === productId && line.size === size),
      );
      writeStoredCart(next);
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    writeStoredCart([]);
    setCartLines([]);
  }, []);

  const cartCount = cartLines.reduce((count, line) => count + line.quantity, 0);

  return { cartLines, cartCount, addItem, changeQuantity, removeItem, clearCart };
}
