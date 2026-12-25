"use client";

import { setCurrency, useCurrency, type CurrencyCode } from "../currency";

export function CurrencySwitcher() {
  const currency = useCurrency();
  const nextCurrency: CurrencyCode = currency === "BDT" ? "USD" : "BDT";
  const label = nextCurrency === "USD" ? "$ USD" : "৳ BDT";

  return (
    <button
      type="button"
      aria-label={`Switch currency to ${nextCurrency}`}
      onClick={() => setCurrency(nextCurrency)}
      className="inline-flex min-h-7 cursor-pointer items-center whitespace-nowrap bg-transparent p-0 text-[13px] !text-[#b0b0b0] transition-colors hover:!text-white dark:!text-zinc-600 dark:hover:!text-black"
    >
      {label}
    </button>
  );
}
