"use client";

import { useSyncExternalStore } from "react";

export type CurrencyCode = "BDT" | "USD";

export const CURRENCY_STORAGE_KEY = "classified.currency";
const CURRENCY_CHANGE_EVENT = "classified-currency-change";
const BDT_PER_USD = 120;

function subscribe(callback: () => void) {
  window.addEventListener(CURRENCY_CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CURRENCY_CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function getStoredCurrency(): CurrencyCode {
  if (typeof window === "undefined") return "BDT";
  try {
    const val = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
    if (val === "USD" || val === "BDT") return val;
  } catch {
    // Ignore storage errors
  }
  return "BDT";
}

function getServerSnapshot(): CurrencyCode {
  return "BDT";
}

export function setCurrency(next: CurrencyCode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CURRENCY_STORAGE_KEY, next);
    window.dispatchEvent(new Event(CURRENCY_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function useCurrency(): CurrencyCode {
  return useSyncExternalStore(subscribe, getStoredCurrency, getServerSnapshot);
}

export function formatCurrencyPrice(amountBDT: number, currency: CurrencyCode): string {
  if (currency === "USD") {
    const usd = Math.max(1, Math.round(amountBDT / BDT_PER_USD));
    return `$${new Intl.NumberFormat("en-US").format(usd)}`;
  }
  return `৳${new Intl.NumberFormat("en-BD").format(amountBDT)}`;
}
