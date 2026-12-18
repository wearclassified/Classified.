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
    <div ref={rootRef} className="relative w-full">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select currency"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border !border-[#2a2a2a] !bg-[#141414] px-3 py-1.5 text-[11px] font-semibold tracking-[0.04em] !text-[#f5f5f5] transition-colors hover:!border-[#03bf93] hover:!text-white dark:!border-zinc-200 dark:!bg-zinc-100 dark:!text-zinc-900 dark:hover:!border-[#03bf93] dark:hover:!text-black"
      >
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="font-mono text-xs leading-none text-[#03bf93]">
            {active.symbol}
          </span>
          <span>{active.label}</span>
        </span>
        <svg
          viewBox="0 0 24 24"
          className={`h-3.5 w-3.5 !text-[#a1a1aa] transition-transform duration-150 dark:!text-zinc-500 ${open ? "rotate-180" : ""}`}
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
          className="absolute left-0 top-full z-30 mt-1.5 w-full rounded-lg border !border-[#2a2a2a] !bg-[#141414] p-1 shadow-xl dark:!border-zinc-200 dark:!bg-white"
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
                className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[11px] font-medium tracking-[0.04em] transition-colors ${
                  isSelected
                    ? "!bg-[#03bf93]/15 !text-[#03bf93]"
                    : "!text-[#d4d4d4] hover:!bg-white/5 hover:!text-white dark:!text-zinc-700 dark:hover:!bg-zinc-100 dark:hover:!text-black"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="w-3 text-center font-mono text-xs">
                    {option.symbol}
                  </span>
                  <span>{option.label}</span>
                </span>
                {isSelected ? (
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#03bf93]" />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
