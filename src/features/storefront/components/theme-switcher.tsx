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

  return (
    <div
      role="group"
      aria-label="Theme mode"
      data-theme-key={THEME_STORAGE_KEY}
      className="inline-flex items-center rounded-full border border-[#292929] bg-[#101010] p-0.5"
    >
      <button
        type="button"
        aria-pressed={theme === "dark"}
        onClick={() => handleSelect("dark")}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] transition-colors ${
          theme === "dark"
            ? "bg-[#03bf93] text-[#051410]"
            : "text-[#9b9b9b] hover:text-white"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
        Dark
      </button>
      <button
        type="button"
        aria-pressed={theme === "light"}
        onClick={() => handleSelect("light")}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] transition-colors ${
          theme === "light"
            ? "bg-[#03bf93] text-[#051410]"
            : "text-[#9b9b9b] hover:text-white"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        Light
      </button>
    </div>
  );
}
