"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { getIsLoggedIn, subscribeAuth } from "@/features/auth/auth-session";
import { applyTheme, getStoredTheme, type ThemePreference } from "@/lib/theme";
import { setCurrency, useCurrency } from "../currency";
import { getAvailableLinks, megaNavigation, type MegaNavId } from "../data/navigation";
import {
  EMPTY_INBOX_STORE,
  INBOX_THREADS,
  readInboxSnapshot,
  subscribeInbox,
} from "../inbox-store";
import {
  CATALOG_NOTIFICATIONS,
  EMPTY_NOTIFICATIONS_STATE,
  readNotificationsSnapshot,
  subscribeNotifications,
} from "../notifications-store";
import { StoreIcon } from "./store-icon";

type MobileBottomNavProps = {
  cartCount?: number;
  cartOpen?: boolean;
  onCart?: () => void;
};

function readThemeSnapshot(): ThemePreference {
  if (typeof document === "undefined") return "light";
  const stored = getStoredTheme();
  if (stored) return stored;
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function subscribeTheme(callback: () => void) {
  if (typeof document === "undefined") return () => {};
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("storage", callback);
  return () => {
    observer.disconnect();
    window.removeEventListener("storage", callback);
  };
}

const NAV_SLOT_STORAGE_KEY = "classified.mobileNavSlot.v1";
const NAV_SLOT_EVENT = "classified-mobile-nav-slot-change";

type NavSlotMode = "hub" | "menu";

let memoryNavSlot: NavSlotMode = "hub";

function readNavSlotSnapshot(): NavSlotMode {
  if (typeof window === "undefined") return "hub";
  try {
    const stored = window.localStorage.getItem(NAV_SLOT_STORAGE_KEY);
    if (stored === "menu" || stored === "hub") {
      memoryNavSlot = stored;
      return stored;
    }
    return memoryNavSlot;
  } catch {
    return memoryNavSlot;
  }
}

function writeNavSlotSnapshot(next: NavSlotMode) {
  memoryNavSlot = next;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(NAV_SLOT_STORAGE_KEY, next);
  } catch {
    // Ignore storage errors; keep in-memory state working
  }
  window.dispatchEvent(new Event(NAV_SLOT_EVENT));
}

function subscribeNavSlot(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(NAV_SLOT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(NAV_SLOT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function MobileBottomNav({
  cartOpen = false,
}: MobileBottomNavProps) {
  const rawPathname = usePathname() ?? "";
  const router = useRouter();
  const pathname = rawPathname === "/" ? "/" : rawPathname.replace(/\/+$/, "");
  const slotMode = useSyncExternalStore(subscribeNavSlot, readNavSlotSnapshot, () => "hub");
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const slotButtonRef = useRef<HTMLButtonElement>(null);
  const pointerStartYRef = useRef<number | null>(null);
  const swipedRef = useRef(false);
  const lastSwipeAtRef = useRef(0);
  const wheelLockRef = useRef(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<MegaNavId | null>("shop");
  const currency = useCurrency();
  const isLoggedIn = useSyncExternalStore(subscribeAuth, getIsLoggedIn, () => false);
  const theme = useSyncExternalStore(subscribeTheme, readThemeSnapshot, () => "light");
  const notifState = useSyncExternalStore(
    subscribeNotifications,
    readNotificationsSnapshot,
    () => EMPTY_NOTIFICATIONS_STATE,
  );
  const inboxState = useSyncExternalStore(
    subscribeInbox,
    readInboxSnapshot,
    () => EMPTY_INBOX_STORE,
  );
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const unreadCount = CATALOG_NOTIFICATIONS.filter(
    (item) => !notifState.dismissedIds.includes(item.id) && !notifState.readIds.includes(item.id),
  ).length;
  const unreadInboxCount = INBOX_THREADS.filter(
    (thread) => !inboxState.readThreads.includes(thread.id),
  ).length;

  const isHubActive = pathname === "/" && !cartOpen && !menuOpen;
  const isStoreActive =
    !cartOpen &&
    !menuOpen &&
    (pathname.startsWith("/shop") ||
      pathname.startsWith("/categories") ||
      pathname.startsWith("/collections") ||
      pathname.startsWith("/product"));
  const isStreetsActive = !cartOpen && !menuOpen && pathname.startsWith("/streets");
  const isNotificationsActive = !cartOpen && !menuOpen && pathname.startsWith("/notifications");
  const isInboxActive =
    !cartOpen &&
    !menuOpen &&
    (pathname.startsWith("/inbox") ||
      pathname.startsWith("/messages") ||
      pathname.startsWith("/contact"));

  const scrollTopIfCurrent = (matches: boolean) => {
    if (matches) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (!isLoggedIn || !menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isLoggedIn, menuOpen]);

  const toggleSlotMode = () => {
    const next: NavSlotMode = readNavSlotSnapshot() === "hub" ? "menu" : "hub";
    if (next === "hub") setMenuOpen(false);
    writeNavSlotSnapshot(next);
  };

  useEffect(() => {
    const el = slotButtonRef.current;
    if (!el) return;

    let touchStartY: number | null = null;
    let touchSwiped = false;

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      touchStartY = event.touches[0].clientY;
      touchSwiped = false;
      setIsDragging(true);
      setDragOffsetY(0);
    };

    const onTouchMove = (event: TouchEvent) => {
      if (touchStartY === null || event.touches.length !== 1) return;
      const deltaY = event.touches[0].clientY - touchStartY;
      if (Math.abs(deltaY) >= 2) {
        event.preventDefault();
        setDragOffsetY(Math.max(-22, Math.min(22, deltaY * 0.55)));
      }
      if (!touchSwiped && Math.abs(deltaY) >= 8) {
        touchSwiped = true;
        lastSwipeAtRef.current = Date.now();
        const next: NavSlotMode = readNavSlotSnapshot() === "hub" ? "menu" : "hub";
        if (next === "hub") setMenuOpen(false);
        writeNavSlotSnapshot(next);
        setIsDragging(false);
        setDragOffsetY(0);
      }
    };

    const onTouchEnd = () => {
      touchStartY = null;
      touchSwiped = false;
      setIsDragging(false);
      setDragOffsetY(0);
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [isLoggedIn]);

  const handleSlotPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "touch") return;
    pointerStartYRef.current = event.clientY;
    swipedRef.current = false;
    setIsDragging(true);
    setDragOffsetY(0);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleSlotPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "touch" || pointerStartYRef.current === null) return;
    const deltaY = event.clientY - pointerStartYRef.current;
    if (Math.abs(deltaY) >= 2) {
      setDragOffsetY(Math.max(-22, Math.min(22, deltaY * 0.55)));
    }
    if (!swipedRef.current && Math.abs(deltaY) >= 8) {
      swipedRef.current = true;
      lastSwipeAtRef.current = Date.now();
      toggleSlotMode();
      setIsDragging(false);
      setDragOffsetY(0);
    }
  };

  const handleSlotPointerEnd = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "touch") return;
    pointerStartYRef.current = null;
    swipedRef.current = false;
    setIsDragging(false);
    setDragOffsetY(0);
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleSlotWheel = (event: React.WheelEvent<HTMLButtonElement>) => {
    if (Math.abs(event.deltaY) < 8 || wheelLockRef.current) return;
    wheelLockRef.current = true;
    toggleSlotMode();
    window.setTimeout(() => {
      wheelLockRef.current = false;
    }, 280);
  };

  const handleSlotClick = () => {
    if (Date.now() - lastSwipeAtRef.current < 350) {
      return;
    }
    if (slotMode === "menu") {
      setMenuOpen((prev) => !prev);
      return;
    }
    setMenuOpen(false);
    if (pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push("/");
    }
  };

  return (
    <>
      <nav
        aria-label="Quick navigation"
        className={`fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto grid max-w-md rounded-full border !border-[#262626] !bg-[#080808] px-2 shadow-lg dark:!border-zinc-200 dark:!bg-white lg:hidden ${
          isLoggedIn ? "grid-cols-5" : "grid-cols-3"
        }`}
      >
        {isLoggedIn ? (
          <button
            ref={slotButtonRef}
            type="button"
            style={{
              touchAction: "none",
              transform: isDragging ? "none" : undefined,
            }}
            onPointerDown={handleSlotPointerDown}
            onPointerMove={handleSlotPointerMove}
            onPointerUp={handleSlotPointerEnd}
            onPointerCancel={handleSlotPointerEnd}
            onWheel={handleSlotWheel}
            onKeyDown={(event) => {
              if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                event.preventDefault();
                toggleSlotMode();
              }
            }}
            onClick={handleSlotClick}
            aria-label={
              slotMode === "hub"
                ? "Hub — swipe vertically to switch to Menu"
                : menuOpen
                  ? "Close Menu — swipe vertically to switch to Hub"
                  : "Menu — swipe vertically to switch to Hub"
            }
            aria-expanded={slotMode === "menu" ? menuOpen : undefined}
            aria-current={slotMode === "hub" && isHubActive ? "page" : undefined}
            className="store-bottom-nav-item relative h-[56px] w-full touch-none select-none overflow-hidden sm:h-[60px]"
          >
            <span
              className={`absolute inset-0 block w-full motion-reduce:transition-none ${
                isDragging
                  ? "transition-none"
                  : "transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
              }`}
              style={{
                transform: `translate3d(0, calc(${slotMode === "hub" ? "0%" : "-100%"} + ${dragOffsetY}px), 0)`,
              }}
            >
              <span className="flex h-[56px] w-full flex-col items-center justify-center gap-[0.2rem] sm:h-[60px]">
                <StoreIcon
                  name="hub"
                  size={19}
                  className={isHubActive ? "text-[#028a6a] dark:text-[#027559]" : ""}
                />
                <span className="whitespace-nowrap">Hub</span>
              </span>
              <span className="flex h-[56px] w-full flex-col items-center justify-center gap-[0.2rem] sm:h-[60px]">
                <StoreIcon
                  name={menuOpen ? "close" : "menu"}
                  size={19}
                  className={menuOpen ? "text-[#028a6a] dark:text-[#027559]" : ""}
                />
                <span className="whitespace-nowrap">Menu</span>
              </span>
            </span>
          </button>
        ) : (
          <Link
            href="/"
            prefetch={false}
            aria-current={isHubActive ? "page" : undefined}
            onClick={() => {
              setMenuOpen(false);
              scrollTopIfCurrent(pathname === "/");
            }}
            className="store-bottom-nav-item w-full"
          >
            <StoreIcon
              name="hub"
              size={19}
              className={isHubActive ? "text-[#028a6a] dark:text-[#027559]" : ""}
            />
            <span className="whitespace-nowrap">Hub</span>
          </Link>
        )}

        <Link
          href="/shop/"
          prefetch={false}
          aria-current={isStoreActive ? "page" : undefined}
          onClick={() => {
            setMenuOpen(false);
            scrollTopIfCurrent(pathname === "/shop");
          }}
          className="store-bottom-nav-item w-full"
        >
          <StoreIcon
            name="store"
            size={19}
            className={isStoreActive ? "text-[#028a6a] dark:text-[#027559]" : ""}
          />
          <span className="whitespace-nowrap">Store</span>
        </Link>

        <Link
          href="/streets/"
          prefetch={false}
          aria-current={isStreetsActive ? "page" : undefined}
          onClick={() => {
            setMenuOpen(false);
            scrollTopIfCurrent(pathname === "/streets");
          }}
          className="store-bottom-nav-item w-full"
        >
          <StoreIcon
            name="streets"
            size={17}
            className={isStreetsActive ? "text-[#028a6a] dark:text-[#027559]" : ""}
          />
          <span className="whitespace-nowrap">Street</span>
        </Link>

        {isLoggedIn ? (
          <>
            <Link
              href="/inbox/"
              prefetch={false}
              aria-current={isInboxActive ? "page" : undefined}
              aria-label={unreadInboxCount > 0 ? `Inbox, ${unreadInboxCount} unread` : "Inbox"}
              onClick={() => {
                setMenuOpen(false);
                scrollTopIfCurrent(pathname === "/inbox");
              }}
              className="store-bottom-nav-item relative w-full"
            >
              <span className="relative inline-flex">
                <StoreIcon
                  name="message"
                  size={19}
                  className={isInboxActive ? "text-[#028a6a] dark:text-[#027559]" : ""}
                />
                {unreadInboxCount > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#028a6a] px-1 font-mono text-[8.5px] font-bold leading-none !text-white ring-2 ring-[#080808] dark:bg-[#027559] dark:ring-white"
                  >
                    {unreadInboxCount > 9 ? "9+" : unreadInboxCount}
                  </span>
                ) : null}
              </span>
              <span className="whitespace-nowrap">Inbox</span>
            </Link>

            <Link
              href="/notifications/"
              prefetch={false}
              aria-current={isNotificationsActive ? "page" : undefined}
              aria-label={
                unreadCount > 0
                  ? `Notifications, ${unreadCount} unread`
                  : "Notifications"
              }
              onClick={() => {
                setMenuOpen(false);
                scrollTopIfCurrent(pathname === "/notifications");
              }}
              className="store-bottom-nav-item relative w-full"
            >
              <span className="relative inline-flex">
                <StoreIcon
                  name="bell"
                  size={19}
                  className={isNotificationsActive ? "text-[#028a6a] dark:text-[#027559]" : ""}
                />
                {unreadCount > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#028a6a] px-1 font-mono text-[8.5px] font-bold leading-none !text-white ring-2 ring-[#080808] dark:bg-[#027559] dark:ring-white"
                  >
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                ) : null}
              </span>
              <span className="whitespace-nowrap text-[7.5px] tracking-tight sm:text-[9.5px] sm:tracking-[0.03em]">
                Notifications
              </span>
            </Link>
          </>
        ) : null}
      </nav>

      {isLoggedIn && isMounted && menuOpen
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Store navigation menu"
              className="fixed inset-0 z-[80] flex flex-col justify-end lg:hidden"
            >
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                className="absolute inset-0 bg-black/55 backdrop-blur-sm motion-safe:animate-[cb-backdrop-in_0.2s_ease-out_both]"
              />
              <div
                style={{ transform: "translate3d(0, 0, 0)" }}
                className="relative z-10 flex max-h-[84dvh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-[#DEDCD5] bg-white text-zinc-950 shadow-[0_-20px_60px_rgba(0,0,0,0.28)] motion-safe:animate-[cb-modal-in_0.28s_cubic-bezier(0.22,1,0.36,1)_both] dark:border-white/12 dark:bg-[#141414] dark:text-white"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-[#DEDCD5] px-5 py-4 dark:border-white/10">
                  <Link
                    href="/"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Classified home"
                    className="inline-flex items-center leading-none"
                  >
                    <BrandLogo
                      showMark={false}
                      className="text-[1.6rem] tracking-tight text-zinc-950 dark:text-white"
                    />
                  </Link>
                  <button
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DEDCD5] text-zinc-700 transition-colors hover:border-zinc-950 hover:text-zinc-950 dark:border-white/15 dark:text-neutral-200 dark:hover:border-[#03bf93] dark:hover:text-white"
                  >
                    <StoreIcon name="close" size={16} />
                  </button>
                </div>

                {/* Scrollable menu body */}
                <div className="scrollbar-hide flex-1 overflow-y-auto px-5 py-3">
                  <div className="divide-y divide-[#DEDCD5] dark:divide-white/10">
                    {megaNavigation.map((item) => {
                      const isExpanded = expandedGroup === item.id;
                      const links = item.columns.flatMap((col) => getAvailableLinks(col.links));
                      return (
                        <div key={item.id} className="py-1">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedGroup((prev) => (prev === item.id ? null : item.id))
                            }
                            className="flex w-full cursor-pointer items-center justify-between py-3 text-left"
                          >
                            <span className="flex items-baseline gap-2.5">
                              <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#027559] dark:text-[#03bf93]">
                                {item.indexLabel.split(" ")[0]}
                              </span>
                              <span className="font-serif text-[1.6rem] font-normal leading-none text-zinc-950 dark:text-white">
                                {item.label}
                              </span>
                            </span>
                            <StoreIcon
                              name={isExpanded ? "chevron-up" : "chevron-down"}
                              size={16}
                              className="text-zinc-500 dark:text-neutral-400"
                            />
                          </button>

                          {isExpanded ? (
                            <div className="pb-3 pl-7">
                              <ul className="space-y-2">
                                {links.map((link) => (
                                  <li key={`${item.id}-${link.label}-${link.href}`}>
                                    <Link
                                      href={link.href}
                                      onClick={() => setMenuOpen(false)}
                                      className="block py-1 font-sans text-[14px] text-zinc-700 transition-colors hover:text-[#027559] dark:text-neutral-300 dark:hover:text-[#03bf93]"
                                    >
                                      {link.label}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>

                  {/* Utility Links */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#DEDCD5] pt-4 dark:border-white/10">
                    {[
                      { label: "Profile", href: "/profile/" },
                      { label: "Track Order", href: "/track-order/" },
                      { label: "FAQ", href: "/faq/" },
                      { label: "Contact", href: "/contact/" },
                    ].map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="flex h-10 items-center justify-center rounded-xl border border-[#DEDCD5] font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-800 transition-colors hover:border-zinc-950 dark:border-white/12 dark:text-neutral-200 dark:hover:border-white"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Footer Controls (Theme + Currency) */}
                <div className="flex items-center justify-between gap-4 border-t border-[#DEDCD5] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5 dark:border-white/10">
                  <div className="flex items-center gap-1 rounded-full border border-[#DEDCD5] p-0.5 dark:border-white/12">
                    {(["light", "dark"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => applyTheme(mode)}
                        className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                          theme === mode
                            ? "!bg-black !text-white dark:!bg-white dark:!text-black"
                            : "text-zinc-600 dark:text-neutral-400"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1 rounded-full border border-[#DEDCD5] p-0.5 dark:border-white/12">
                    {(["BDT", "USD"] as const).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setCurrency(code)}
                        className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                          currency === code
                            ? "!bg-black !text-white dark:!bg-white dark:!text-black"
                            : "text-zinc-600 dark:text-neutral-400"
                        }`}
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
