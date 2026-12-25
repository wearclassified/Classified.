"use client";

import { useSyncExternalStore } from "react";
import { applyTheme, getStoredTheme, THEME_STORAGE_KEY, type ThemePreference } from "@/lib/theme";

const THEME_CHANGE_EVENT = "classified-theme-change";

function subscribe(callback: () => void) {
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot(): ThemePreference {
  const stored = getStoredTheme();
  if (stored) return stored;
  if (typeof document !== "undefined" && document.documentElement.classList.contains("dark")) {
    return "dark";
  }
  return "light";
}

function getServerSnapshot(): ThemePreference {
  return "light";
}

export function ThemeSwitcher() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function handleSelect(next: ThemePreference) {
    applyTheme(next);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
    }
  }

  const nextTheme: ThemePreference = theme === "dark" ? "light" : "dark";
  const label = theme === "dark" ? "Light Mode" : "Dark Mode";

  return (
    <button
      type="button"
      data-theme-key={THEME_STORAGE_KEY}
      aria-label={`Switch to ${nextTheme} mode`}
      onClick={() => handleSelect(nextTheme)}
      className="inline-flex min-h-7 cursor-pointer items-center whitespace-nowrap bg-transparent p-0 text-[13px] !text-[#b0b0b0] transition-colors hover:!text-white dark:!text-zinc-600 dark:hover:!text-black"
    >
      {label}
    </button>
  );
}
