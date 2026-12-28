"use client";

import { useCallback, useEffect, useState } from "react";

const WISHLIST_STORAGE_KEY = "classified.wishlist.v1";
const WISHLIST_CHANGE_EVENT = "classified-wishlist-change";

function readStoredWishlist(): Set<string> {
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === "string"));
  } catch {
    return new Set();
  }
}

function writeStoredWishlist(ids: Set<string>) {
  try {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify([...ids]));
    window.dispatchEvent(new Event(WISHLIST_CHANGE_EVENT));
  } catch {
    // Ignore storage quota or private-browsing failures
  }
}

/**
 * Shared client-side wishlist hook backed by localStorage so saved pieces
 * persist across reloads and stay synced across pages and browser tabs.
 */
export function useStorefrontWishlist() {
  const [wishlist, setWishlist] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const hydrate = () => setWishlist(readStoredWishlist());
    const frame = window.requestAnimationFrame(hydrate);

    const handleStorage = (event: StorageEvent) => {
      if (event.key === WISHLIST_STORAGE_KEY) {
        hydrate();
      }
    };
    const handleChange = () => hydrate();

    window.addEventListener("storage", handleStorage);
    window.addEventListener(WISHLIST_CHANGE_EVENT, handleChange);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(WISHLIST_CHANGE_EVENT, handleChange);
    };
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    let added = false;
    setWishlist((current) => {
      const next = new Set(current);
      if (next.has(productId)) {
        next.delete(productId);
        added = false;
      } else {
        next.add(productId);
        added = true;
      }
      writeStoredWishlist(next);
      return next;
    });
    return added;
  }, []);

  return { wishlist, toggleWishlist };
}
