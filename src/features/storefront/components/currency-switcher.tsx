"use client";

import { setCurrency, useCurrency, type CurrencyCode } from "../currency";

export function CurrencySwitcher() {
  const currency = useCurrency();

  return (
    <label className="relative inline-flex cursor-pointer items-center">
      <span className="sr-only">Select currency</span>
      <select
        aria-label="Currency"
        value={currency}
        onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
        className="cursor-pointer appearance-none rounded-full border border-[#292929] bg-[#101010] py-1 pl-3 pr-7 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#f5f5f5] transition-colors hover:border-[#03bf93] focus:outline-none dark:border-zinc-300 dark:bg-zinc-100 dark:text-black"
      >
        <option value="BDT">BDT (৳)</option>
        <option value="USD">USD ($)</option>
      </select>
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute right-2.5 h-3 w-3 text-[#9b9b9b] dark:text-zinc-600"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </label>
  );
}
