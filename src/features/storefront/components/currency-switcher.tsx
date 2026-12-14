"use client";

import { useEffect, useRef, useState } from "react";
import { setCurrency, useCurrency, type CurrencyCode } from "../currency";

const currencyOptions: { code: CurrencyCode; symbol: string; label: string }[] = [
  { code: "BDT", symbol: "৳", label: "BDT" },
  { code: "USD", symbol: "$", label: "USD" },
];

export function CurrencySwitcher() {
  const currency = useCurrency();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const active = currencyOptions.find((o) => o.code === currency) ?? currencyOptions[0];

  return (
    <div ref={rootRef} className="relative inline-flex items-center">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select currency"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex cursor-pointer items-center gap-1 bg-transparent p-0 text-[10px] tracking-[0.04em] text-[#9b9b9b] transition-colors hover:text-white dark:text-zinc-600 dark:hover:text-black"
      >
        <span aria-hidden="true" className="font-mono text-[11px] leading-none">
          {active.symbol}
        </span>
        <span>{active.label}</span>
        <svg
          viewBox="0 0 24 24"
          className={`h-3 w-3 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label="Currency options"
          className="absolute bottom-full right-0 z-30 mb-2 min-w-[92px] rounded-xl border border-[#292929] bg-[#141414] p-1 shadow-xl dark:border-zinc-200 dark:bg-white"
        >
          {currencyOptions.map((option) => {
            const isSelected = option.code === currency;
            return (
              <button
                key={option.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setCurrency(option.code);
                  setOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[10px] font-medium tracking-[0.04em] transition-colors ${
                  isSelected
                    ? "text-[#03bf93]"
                    : "text-[#d4d4d4] hover:bg-white/5 hover:text-white dark:text-zinc-700 dark:hover:bg-zinc-100 dark:hover:text-black"
                }`}
              >
                <span aria-hidden="true" className="w-3 text-center font-mono text-[11px]">
                  {option.symbol}
                </span>
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
