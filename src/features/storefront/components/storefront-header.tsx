"use client";

import { useState, useEffect, useRef, useCallback, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { AUTH_CHANGE_EVENT, getIsLoggedIn } from "@/features/auth/auth-session";
import {
  EMPTY_PROFILE_AVATAR,
  readProfileAvatarSnapshot,
  subscribeProfileAvatar,
} from "@/features/auth/profile-avatar";
import type { StoreProduct } from "../data/home-catalog";
import { getAvailableLinks, megaNavigation, type MegaNavId, type MegaNavLink } from "../data/navigation";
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
import { EditionsMegaMenu } from "./editions-mega-menu";
import {
  DesktopInboxPopover,
  DesktopNotificationsPopover,
  FacebookBellIcon,
  FacebookMessengerIcon,
} from "./header-popovers";
import { LaunchpadMegaMenu } from "./launchpad-mega-menu";
import { OriginMegaMenu } from "./origin-mega-menu";
import { ShopMegaMenu } from "./shop-mega-menu";
import { StoreIcon } from "./store-icon";
import { TopAnnouncementBar } from "./top-announcement-bar";
import { UndergroundMegaMenu } from "./underground-mega-menu";

const SearchResultsDropdown = dynamic(
  () => import("./storefront-overlays").then((m) => m.SearchResultsDropdown),
  { ssr: false },
);
const LoginForm = dynamic(
  () => import("@/features/auth/components/login-form").then((m) => m.LoginForm),
  { ssr: false },
);

type StorefrontHeaderProps = {
  cartCount: number;
  searchOpen: boolean;
  searchQuery: string;
  searchResults: StoreProduct[];
  onCart: () => void;
  onSearch: () => void;
  onSearchQueryChange: (query: string) => void;
  onSearchClose: () => void;
  onQuickView: (product: StoreProduct) => void;
};

export function StorefrontHeader({
  cartCount,
  searchOpen,
  searchQuery,
  searchResults,
  onCart,
  onSearch,
  onSearchQueryChange,
  onSearchClose,
  onQuickView,
}: StorefrontHeaderProps) {
  const [activeMegaId, setActiveMegaId] = useState<MegaNavId | null>(null);
  const [renderedMegaId, setRenderedMegaId] = useState<MegaNavId | null>(null);
  const [megaClosing, setMegaClosing] = useState(false);
  const [shopSession, setShopSession] = useState(0);
  const [launchpadSession, setLaunchpadSession] = useState(0);
  const [editionsSession, setEditionsSession] = useState(0);
  const [originSession, setOriginSession] = useState(0);
  const [undergroundSession, setUndergroundSession] = useState(0);
  const [hoveredLink, setHoveredLink] = useState<MegaNavLink | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activePopover, setActivePopover] = useState<"inbox" | "notifications" | null>(null);
  const desktopActionsRef = useRef<HTMLDivElement>(null);
  const inboxBtnRef = useRef<HTMLButtonElement>(null);
  const notificationsBtnRef = useRef<HTMLButtonElement>(null);
  const profileAvatar = useSyncExternalStore(
    subscribeProfileAvatar,
    readProfileAvatarSnapshot,
    () => EMPTY_PROFILE_AVATAR,
  );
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
  const unreadNotificationsCount = CATALOG_NOTIFICATIONS.filter(
    (item) => !notifState.dismissedIds.includes(item.id) && !notifState.readIds.includes(item.id),
  ).length;
  const unreadInboxCount = INBOX_THREADS.filter(
    (thread) => !inboxState.readThreads.includes(thread.id),
  ).length;
  const megaCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const megaUnmountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const megaSwitchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerContainerRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const navButtonRefs = useRef<Partial<Record<MegaNavId, HTMLButtonElement | null>>>({});
  const navIndicatorRef = useRef<HTMLSpanElement>(null);
  const navIndicatorVisibleRef = useRef(false);
  const activeIndicatorIdRef = useRef<MegaNavId | null>(null);

  const moveNavIndicator = useCallback((id: MegaNavId | null) => {
    const indicator = navIndicatorRef.current;
    if (!indicator) return;

    if (activeIndicatorIdRef.current && activeIndicatorIdRef.current !== id) {
      const prevBtn = navButtonRefs.current[activeIndicatorIdRef.current];
      if (prevBtn) prevBtn.dataset.active = "false";
    }
    activeIndicatorIdRef.current = id;

    if (!id) {
      navIndicatorVisibleRef.current = false;
      indicator.dataset.visible = "false";
      indicator.style.setProperty("--nav-ind-scale", "0.95");
      return;
    }

    const btn = navButtonRefs.current[id];
    if (!btn) return;
    btn.dataset.active = "true";

    const x = btn.offsetLeft;
    const width = btn.offsetWidth;

    if (!navIndicatorVisibleRef.current) {
      indicator.style.transition = "none";
      indicator.style.setProperty("--nav-ind-x", `${x}px`);
      indicator.style.width = `${width}px`;
      indicator.style.setProperty("--nav-ind-scale", "0.95");
      navIndicatorVisibleRef.current = true;
      requestAnimationFrame(() => {
        if (!navIndicatorVisibleRef.current || navIndicatorRef.current !== indicator) return;
        indicator.style.transition = "";
        indicator.style.setProperty("--nav-ind-scale", "1");
        indicator.dataset.visible = "true";
      });
    } else {
      indicator.style.transition = "";
      indicator.style.setProperty("--nav-ind-x", `${x}px`);
      indicator.style.width = `${width}px`;
      indicator.style.setProperty("--nav-ind-scale", "1");
      indicator.dataset.visible = "true";
    }
  }, []);

  useEffect(() => {
    if (!navRef.current?.matches(":hover")) {
      moveNavIndicator(activeMegaId);
    }
  }, [activeMegaId, moveNavIndicator]);

  useEffect(() => {
    return () => {
      if (megaCloseTimerRef.current) clearTimeout(megaCloseTimerRef.current);
      if (megaUnmountTimerRef.current) clearTimeout(megaUnmountTimerRef.current);
      if (megaSwitchTimerRef.current) clearTimeout(megaSwitchTimerRef.current);
    };
  }, []);

  const pathname = usePathname() ?? "";
  const isStreetsPage = pathname === "/streets" || pathname.startsWith("/streets/");
  const isProfilePage = pathname === "/profile" || pathname.startsWith("/profile/");
  const isInboxPage =
    pathname === "/inbox" ||
    pathname.startsWith("/inbox/") ||
    pathname === "/messages" ||
    pathname.startsWith("/messages/");
  const isNotificationsPage =
    pathname === "/notifications" || pathname.startsWith("/notifications/");
  const hideDesktopSearch = isProfilePage;
  const hideMobileSearch = isStreetsPage || isProfilePage;
  const hideMobileBag = isStreetsPage || isProfilePage;
  const hideProfile = isProfilePage;
  const [searchPhase, setSearchPhase] = useState<"closed" | "open" | "closing">(
    searchOpen ? "open" : "closed",
  );
  const isSearchActive = !hideDesktopSearch && (searchOpen || searchPhase !== "closed");

  const openMegaMenu = (id: MegaNavId, immediate = false) => {
    if (isSearchActive) return;
    setActivePopover(null);
    if (megaCloseTimerRef.current) {
      clearTimeout(megaCloseTimerRef.current);
      megaCloseTimerRef.current = null;
    }
    if (megaUnmountTimerRef.current) {
      clearTimeout(megaUnmountTimerRef.current);
      megaUnmountTimerRef.current = null;
    }
    if (megaSwitchTimerRef.current) {
      clearTimeout(megaSwitchTimerRef.current);
      megaSwitchTimerRef.current = null;
    }
    if (immediate) {
      setMegaClosing(false);
      setRenderedMegaId(id);
      setActiveMegaId((prev) => {
        if (prev !== id) {
          setHoveredLink(null);
          if (id === "shop") setShopSession((count) => count + 1);
          if (id === "launchpad") setLaunchpadSession((count) => count + 1);
          if (id === "editions") setEditionsSession((count) => count + 1);
          if (id === "origin") setOriginSession((count) => count + 1);
          if (id === "underground") setUndergroundSession((count) => count + 1);
        }
        return id;
      });
      return;
    }
    megaSwitchTimerRef.current = setTimeout(() => {
      megaSwitchTimerRef.current = null;
      setMegaClosing(false);
      setRenderedMegaId(id);
      setActiveMegaId((prev) => {
        if (prev === id) return prev;
        setHoveredLink(null);
        if (id === "shop") setShopSession((count) => count + 1);
        if (id === "launchpad") setLaunchpadSession((count) => count + 1);
        if (id === "editions") setEditionsSession((count) => count + 1);
        if (id === "origin") setOriginSession((count) => count + 1);
        if (id === "underground") setUndergroundSession((count) => count + 1);
        return id;
      });
    }, 55);
  };

  const closeMegaMenu = useCallback(
    (restoreFocus = false) => {
      if (megaSwitchTimerRef.current) {
        clearTimeout(megaSwitchTimerRef.current);
        megaSwitchTimerRef.current = null;
      }
      if (megaCloseTimerRef.current) {
        clearTimeout(megaCloseTimerRef.current);
        megaCloseTimerRef.current = null;
      }
      if (megaUnmountTimerRef.current) {
        clearTimeout(megaUnmountTimerRef.current);
        megaUnmountTimerRef.current = null;
      }
      const prevId = activeIndicatorIdRef.current;
      setActiveMegaId(null);
      setMegaClosing(true);
      setHoveredLink(null);
      moveNavIndicator(null);
      megaUnmountTimerRef.current = setTimeout(() => {
        megaUnmountTimerRef.current = null;
        setRenderedMegaId(null);
        setMegaClosing(false);
      }, 250);
      if (restoreFocus && prevId) {
        navButtonRefs.current[prevId]?.focus();
      }
    },
    [moveNavIndicator],
  );

  const scheduleCloseMegaMenu = () => {
    if (megaSwitchTimerRef.current) {
      clearTimeout(megaSwitchTimerRef.current);
      megaSwitchTimerRef.current = null;
    }
    if (megaCloseTimerRef.current) clearTimeout(megaCloseTimerRef.current);
    megaCloseTimerRef.current = setTimeout(() => {
      megaCloseTimerRef.current = null;
      closeMegaMenu(false);
    }, 120);
  };
  const onSearchCloseRef = useRef(onSearchClose);

  useEffect(() => {
    onSearchCloseRef.current = onSearchClose;
  }, [onSearchClose]);

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 15);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const syncAuth = () => {
      const next = getIsLoggedIn();
      setIsLoggedIn(next);
      if (!next) setActivePopover(null);
    };
    syncAuth();
    window.addEventListener(AUTH_CHANGE_EVENT, syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  useEffect(() => {
    if (!loginOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (document.querySelector('[data-nested-auth-modal="true"]')) {
          return;
        }
        setLoginOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [loginOpen]);

  const pillCardClass = isScrolled
    ? "store-header-pill border border-[#292929]/80 shadow-lg backdrop-blur-md"
    : "border border-transparent bg-transparent shadow-none";

  useEffect(() => {
    if (!activeMegaId) return;
    function handlePointerDown(event: MouseEvent) {
      if (headerContainerRef.current && !headerContainerRef.current.contains(event.target as Node)) {
        closeMegaMenu();
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMegaMenu(true);
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeMegaId, closeMegaMenu]);

  useEffect(() => {
    if (!activePopover) return;
    function handlePointerDown(event: MouseEvent) {
      if (desktopActionsRef.current && !desktopActionsRef.current.contains(event.target as Node)) {
        setActivePopover(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        const prev = activePopover;
        setActivePopover(null);
        if (prev === "inbox") inboxBtnRef.current?.focus();
        if (prev === "notifications") notificationsBtnRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activePopover]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (searchOpen) {
        closeMegaMenu();
        setActivePopover(null);
        setSearchPhase("open");
        return;
      }
      setSearchPhase((prev) => (prev === "open" ? "closing" : prev));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [searchOpen, closeMegaMenu]);

  useEffect(() => {
    if (searchPhase !== "closing") return;
    const timer = setTimeout(() => {
      setSearchPhase("closed");
    }, 230);
    return () => clearTimeout(timer);
  }, [searchPhase]);

  useEffect(() => {
    if (searchPhase !== "open") return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onSearchCloseRef.current();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [searchPhase]);

  const showSearchBackdrop = searchPhase !== "closed";
  const isSearchDimmed = searchPhase === "open";
  const searchSiblingClass = `${
    isSearchActive ? "pointer-events-none select-none" : "pointer-events-auto"
  } ${isSearchDimmed ? "opacity-35 blur-[5px]" : ""}`;

  return (
    <>
      <div className="sticky top-0 z-40 w-full -mb-14 lg:-mb-[72px]">
        <TopAnnouncementBar />
        <div
          ref={headerContainerRef}
          className="relative z-30"
          onBlurCapture={(event) => {
            if (
              activeMegaId &&
              event.relatedTarget &&
              !event.currentTarget.contains(event.relatedTarget as Node)
            ) {
              closeMegaMenu();
            }
          }}
        >
          {showSearchBackdrop ? (
            <button
              type="button"
              aria-label="Close search"
              onClick={onSearchClose}
              className={`fixed inset-0 z-20 cursor-pointer bg-black/70 backdrop-blur-md transition-opacity duration-200 ${
                searchPhase === "closing" ? "pointer-events-none opacity-0" : "opacity-100"
              }`}
            />
          ) : null}

          <header
            data-scrolled={isScrolled ? "true" : "false"}
            className="store-header pointer-events-none relative z-30 hidden h-[72px] lg:block"
          >
            <div className="mx-auto grid h-full w-full grid-cols-[1fr_auto_1fr] items-center px-8 xl:px-16">
              <Link
                href="/"
                aria-label="Classified home"
                tabIndex={isSearchActive ? -1 : undefined}
                className={`inline-flex h-11 w-fit items-center rounded-full px-4 leading-none transition-[background-color,border-color,box-shadow,opacity,filter] duration-200 motion-reduce:transition-none ${searchSiblingClass} ${pillCardClass}`}
              >
                <BrandLogo showMark={false} className="text-[1.65rem] tracking-tight text-[#f5f5f5]" />
              </Link>

              <nav
                ref={navRef}
                aria-label="Main navigation"
                onMouseLeave={() => {
                  moveNavIndicator(activeMegaId);
                  scheduleCloseMegaMenu();
                }}
                className={`store-nav-sliding relative flex h-11 items-center gap-1 rounded-full px-[3px] transition-[background-color,border-color,box-shadow,opacity,filter] duration-200 motion-reduce:transition-none ${searchSiblingClass} ${pillCardClass}`}
              >
                <span
                  ref={navIndicatorRef}
                  aria-hidden="true"
                  data-visible="false"
                  className="store-nav-indicator"
                />
                {megaNavigation.map((item, idx) => {
                  const isActive = !isSearchActive && activeMegaId === item.id;
                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        navButtonRefs.current[item.id] = el;
                      }}
                      type="button"
                      tabIndex={isSearchActive ? -1 : undefined}
                      aria-expanded={isActive}
                      aria-haspopup="true"
                      aria-controls="store-mega-panel"
                      data-active={isActive ? "true" : "false"}
                      onMouseEnter={() => {
                        if (isSearchActive) return;
                        moveNavIndicator(item.id);
                        openMegaMenu(item.id);
                      }}
                      onFocus={() => {
                        if (isSearchActive) return;
                        moveNavIndicator(item.id);
                        openMegaMenu(item.id, true);
                      }}
                      onBlur={() => moveNavIndicator(activeMegaId)}
                      onClick={() => {
                        if (isSearchActive) return;
                        if (megaSwitchTimerRef.current) {
                          clearTimeout(megaSwitchTimerRef.current);
                          megaSwitchTimerRef.current = null;
                        }
                        setActiveMegaId((prev) => (prev === item.id ? null : item.id));
                      }}
                      onKeyDown={(event) => {
                        if (isSearchActive) return;
                        if (event.key === "ArrowDown") {
                          event.preventDefault();
                          openMegaMenu(item.id, true);
                          requestAnimationFrame(() => {
                            document
                              .querySelector<HTMLAnchorElement>("#store-mega-panel a")
                              ?.focus();
                          });
                        } else if (event.key === "ArrowRight") {
                          event.preventDefault();
                          const next = megaNavigation[(idx + 1) % megaNavigation.length];
                          navButtonRefs.current[next.id]?.focus();
                        } else if (event.key === "ArrowLeft") {
                          event.preventDefault();
                          const prev =
                            megaNavigation[(idx - 1 + megaNavigation.length) % megaNavigation.length];
                          navButtonRefs.current[prev.id]?.focus();
                        }
                      }}
                      className="store-nav-link z-10 cursor-pointer"
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              <div
                ref={desktopActionsRef}
                data-authed={isLoggedIn ? "true" : "false"}
                className="store-desktop-actions relative pointer-events-auto flex h-11 w-full items-center justify-end gap-1 xl:gap-2"
              >
                {!hideDesktopSearch ? (
                  <SearchHeaderAction
                    inputId="store-search-desktop"
                    phase={searchPhase}
                    query={searchQuery}
                    results={searchResults}
                    onOpen={() => {
                      setActivePopover(null);
                      onSearch();
                    }}
                    onQueryChange={onSearchQueryChange}
                    onClose={onSearchClose}
                    onQuickView={onQuickView}
                  />
                ) : null}
                <div
                  className={`flex items-center gap-1 transition-[opacity,filter] duration-200 motion-reduce:transition-none xl:gap-2 ${searchSiblingClass}`}
                >
                  {isLoggedIn ? (
                    <>
                      <button
                        ref={inboxBtnRef}
                        type="button"
                        aria-label={
                          unreadInboxCount > 0 ? `Inbox, ${unreadInboxCount} unread` : "Inbox"
                        }
                        aria-expanded={activePopover === "inbox"}
                        aria-haspopup="dialog"
                        data-popover-open={activePopover === "inbox" ? "true" : "false"}
                        tabIndex={isSearchActive ? -1 : undefined}
                        onClick={() => {
                          closeMegaMenu();
                          onSearchCloseRef.current();
                          setActivePopover((prev) => (prev === "inbox" ? null : "inbox"));
                        }}
                        className="store-header-action relative"
                      >
                        <FacebookMessengerIcon
                          active={activePopover === "inbox" || isInboxPage}
                          size={20}
                        />
                        {unreadInboxCount > 0 ? (
                          <span
                            aria-hidden="true"
                            className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#027559] px-1 font-mono text-[9px] font-bold leading-none !text-white"
                          >
                            {unreadInboxCount > 9 ? "9+" : unreadInboxCount}
                          </span>
                        ) : null}
                        {isInboxPage && activePopover !== "inbox" ? (
                          <span
                            aria-hidden="true"
                            className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#028a6a] dark:bg-[#03bf93]"
                          />
                        ) : null}
                      </button>
                      <button
                        ref={notificationsBtnRef}
                        type="button"
                        aria-label={
                          unreadNotificationsCount > 0
                            ? `Notifications, ${unreadNotificationsCount} unread`
                            : "Notifications"
                        }
                        aria-expanded={activePopover === "notifications"}
                        aria-haspopup="dialog"
                        data-popover-open={activePopover === "notifications" ? "true" : "false"}
                        tabIndex={isSearchActive ? -1 : undefined}
                        onClick={() => {
                          closeMegaMenu();
                          onSearchCloseRef.current();
                          setActivePopover((prev) =>
                            prev === "notifications" ? null : "notifications",
                          );
                        }}
                        className="store-header-action relative"
                      >
                        <FacebookBellIcon
                          active={activePopover === "notifications" || isNotificationsPage}
                          size={20}
                        />
                        {unreadNotificationsCount > 0 ? (
                          <span
                            aria-hidden="true"
                            className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#027559] px-1 font-mono text-[9px] font-bold leading-none !text-white"
                          >
                            {unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount}
                          </span>
                        ) : null}
                        {isNotificationsPage && activePopover !== "notifications" ? (
                          <span
                            aria-hidden="true"
                            className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#028a6a] dark:bg-[#03bf93]"
                          />
                        ) : null}
                      </button>
                    </>
                  ) : null}
                  <HeaderAction
                    label={`Shopping bag, ${cartCount} items`}
                    onClick={() => {
                      setActivePopover(null);
                      onCart();
                    }}
                    count={cartCount}
                  >
                    <StoreIcon name="bag" />
                  </HeaderAction>
                  {!hideProfile ? (
                    isLoggedIn ? (
                      <Link
                        href="/profile/"
                        aria-label={`${profileAvatar.displayName} — profile`}
                        tabIndex={isSearchActive ? -1 : undefined}
                        onClick={() => setActivePopover(null)}
                        className="store-header-avatar !bg-[#141414] font-serif text-[11.5px] italic leading-none tracking-[-0.02em] !text-white"
                      >
                        {profileAvatar.avatarUrl ? (
                          <Image
                            src={profileAvatar.avatarUrl}
                            alt={`${profileAvatar.displayName} profile photo`}
                            width={44}
                            height={44}
                            unoptimized
                            className="h-full w-full object-cover transition-transform duration-300 ease-out motion-reduce:transition-none"
                          />
                        ) : (
                          profileAvatar.initials
                        )}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        aria-label="Account — log in"
                        tabIndex={isSearchActive ? -1 : undefined}
                        onClick={() => {
                          closeMegaMenu();
                          setActivePopover(null);
                          onSearchCloseRef.current();
                          setLoginOpen(true);
                        }}
                        className="store-header-action"
                      >
                        <StoreIcon name="user" />
                      </button>
                    )
                  ) : null}
                </div>

                {isLoggedIn && activePopover === "inbox" ? (
                  <div className="absolute right-0 top-[calc(100%+12px)] z-50">
                    <DesktopInboxPopover
                      isLoggedIn={isLoggedIn}
                      onClose={() => setActivePopover(null)}
                      onOpenLogin={() => {
                        closeMegaMenu();
                        onSearchCloseRef.current();
                        setLoginOpen(true);
                      }}
                    />
                  </div>
                ) : null}

                {isLoggedIn && activePopover === "notifications" ? (
                  <div className="absolute right-0 top-[calc(100%+12px)] z-50">
                    <DesktopNotificationsPopover
                      isLoggedIn={isLoggedIn}
                      onClose={() => setActivePopover(null)}
                      onOpenLogin={() => {
                        closeMegaMenu();
                        onSearchCloseRef.current();
                        setLoginOpen(true);
                      }}
                    />
                  </div>
                ) : null}
              </div>
            </div>
          </header>

          {/* Full-Width Blurred Backdrop when Mega Menu is Open */}
          {renderedMegaId ? (
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => closeMegaMenu(false)}
              className={`fixed inset-0 z-20 hidden cursor-pointer transition-[opacity,backdrop-filter] ease-out motion-reduce:transition-none lg:block ${
                activeMegaId && !megaClosing
                  ? "bg-black/40 opacity-100 backdrop-blur-sm duration-300"
                  : "pointer-events-none bg-black/40 opacity-0 backdrop-blur-none duration-[250ms]"
              }`}
            />
          ) : null}

          {/* Centered Luxury Editorial Desktop Mega Dropdown (single instance) */}
          {(() => {
            const displayItem = megaNavigation.find((item) => item.id === renderedMegaId) ?? null;
            const isMenuVisible = Boolean(activeMegaId && !megaClosing);
            const isShopMenu = displayItem?.id === "shop";
            const isLaunchpadMenu = displayItem?.id === "launchpad";
            const isEditionsMenu = displayItem?.id === "editions";
            const isOriginMenu = displayItem?.id === "origin";
            const isUndergroundMenu = displayItem?.id === "underground";
            return (
              <div
                id="store-mega-panel"
                onMouseEnter={() => {
                  if (isSearchActive) return;
                  const keepId = activeMegaId ?? renderedMegaId;
                  if (keepId) openMegaMenu(keepId, true);
                }}
                onMouseLeave={scheduleCloseMegaMenu}
                aria-hidden={!isMenuVisible}
                className={`store-mega-panel absolute left-1/2 top-[calc(100%+10px)] z-30 hidden w-[min(92vw,1160px)] -translate-x-1/2 rounded-2xl border shadow-2xl transition-[opacity,transform] ease-out before:absolute before:inset-x-0 before:-top-[24px] before:h-[25px] before:content-[''] motion-reduce:transition-none lg:block ${
                  isMenuVisible
                    ? "pointer-events-auto translate-y-0 scale-100 opacity-100 duration-300"
                    : "pointer-events-none -translate-y-1.5 scale-[0.99] opacity-0 duration-[250ms] !border-transparent"
                }`}
              >
                {displayItem ? (
                  isShopMenu ? (
                    <ShopMegaMenu
                      key={shopSession}
                      onClose={closeMegaMenu}
                    />
                  ) : isLaunchpadMenu ? (
                    <LaunchpadMegaMenu
                      key={launchpadSession}
                      onClose={closeMegaMenu}
                    />
                  ) : isEditionsMenu ? (
                    <EditionsMegaMenu
                      key={editionsSession}
                      onClose={closeMegaMenu}
                    />
                  ) : isOriginMenu ? (
                    <OriginMegaMenu
                      key={originSession}
                      onClose={closeMegaMenu}
                    />
                  ) : isUndergroundMenu ? (
                    <UndergroundMegaMenu
                      key={undergroundSession}
                      onClose={closeMegaMenu}
                    />
                  ) : (
                    <div key={displayItem.id} className="mega-content-enter w-full px-8 pb-6 pt-8 xl:px-10">
                      {/* Editorial Headline & Subtitle */}
                      <div className="mb-7 border-b !border-[#262626] pb-5 dark:!border-zinc-200">
                        <h2 className="text-2xl font-bold tracking-[-0.025em] !text-white dark:!text-[#0a0a0a] xl:text-[1.75rem]">
                          {displayItem.headline}
                        </h2>
                        <p className="mt-1 text-xs tracking-[0.02em] !text-[#a1a1aa] dark:!text-zinc-600">
                          {displayItem.subtitle}
                        </p>
                      </div>

                      {/* Three-Section Layout: 25% / 25% / 50% with consistent height */}
                      <div className="grid min-h-[250px] grid-cols-[1fr_1fr_2fr] items-start gap-10 xl:gap-12">
                        {displayItem.columns.map((column) => {
                          const links = getAvailableLinks(column.links);
                          return (
                            <div key={column.title}>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] !text-[#8a8a8a] dark:!text-zinc-500">
                                {column.title}
                              </p>
                              <ul className="mt-4 space-y-2.5">
                                {links.map((link) => (
                                  <li key={link.label}>
                                    <Link
                                      href={link.href}
                                      onClick={() => closeMegaMenu(false)}
                                      onMouseEnter={() => setHoveredLink(link)}
                                      onFocus={() => setHoveredLink(link)}
                                      className="relative inline-block py-0.5 text-[14px] font-normal tracking-[-0.01em] !text-[#e4e4e7] transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[#03bf93] after:transition-transform after:duration-200 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:!text-[#03bf93] hover:after:scale-x-100 focus-visible:!text-[#03bf93] focus-visible:after:scale-x-100 motion-reduce:after:transition-none dark:!text-zinc-800 dark:hover:!text-[#03bf93]"
                                    >
                                      {link.label}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          );
                        })}

                        {/* Right Section (50%): Sharp Rectangular Editorial Visual */}
                        {(() => {
                          const overlayImage =
                            hoveredLink?.previewImage &&
                            hoveredLink.previewImage !== displayItem.featuredImage
                              ? hoveredLink.previewImage
                              : null;
                          const overlayAlt = hoveredLink?.previewAlt ?? displayItem.featuredImageAlt;
                          const displayTitle = hoveredLink?.previewTitle ?? displayItem.featuredTitle;
                          const displayHref = hoveredLink?.href ?? displayItem.ctaHref;

                          return (
                            <div className="flex flex-col">
                              <Link
                                href={displayHref}
                                onClick={() => closeMegaMenu(false)}
                                className="group block overflow-hidden rounded-xl !bg-[#141414] dark:!bg-zinc-100"
                              >
                                <div className="relative aspect-[16/9] w-full overflow-hidden">
                                  <img
                                    src={displayItem.featuredImage}
                                    alt={displayItem.featuredImageAlt}
                                    loading="eager"
                                    decoding="async"
                                    className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025] motion-reduce:transition-none"
                                  />
                                  {overlayImage ? (
                                    <img
                                      key={overlayImage}
                                      src={overlayImage}
                                      alt={overlayAlt}
                                      loading="eager"
                                      decoding="async"
                                      className="mega-img-enter absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025] motion-reduce:transition-none"
                                    />
                                  ) : null}
                                </div>
                              </Link>
                              <div className="mt-3 flex items-baseline justify-between gap-4">
                                <span
                                  key={displayTitle}
                                  className="mega-img-enter text-sm font-semibold tracking-[-0.01em] !text-white dark:!text-[#0a0a0a]"
                                >
                                  {displayTitle}
                                </span>
                                <Link
                                  href={displayItem.ctaHref}
                                  onClick={() => closeMegaMenu(false)}
                                  className="relative inline-block text-[11px] font-semibold uppercase tracking-[0.16em] !text-[#03bf93] after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[#03bf93] after:transition-transform after:duration-200 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:after:scale-x-100"
                                >
                                  {displayItem.ctaLabel}
                                </Link>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Bottom Signature */}
                      <div className="mt-7 flex items-center justify-between border-t !border-[#262626] pt-4 text-[10px] font-medium uppercase tracking-[0.22em] !text-[#8a8a8a] dark:!border-zinc-200 dark:!text-zinc-500">
                        <span>CLASSIFIED. / NOT FOR EVERYONE.</span>
                        <span className="font-mono">{displayItem.indexLabel}</span>
                      </div>
                    </div>
                  )
                ) : null}
              </div>
            );
          })()}

          <header
            data-scrolled={isScrolled ? "true" : "false"}
            className="store-header store-header-bar pointer-events-none relative z-30 flex h-14 items-center justify-between px-3.5 lg:hidden"
          >
            <Link
              href="/"
              aria-label="Classified home"
              tabIndex={isSearchActive ? -1 : undefined}
              className={`store-mobile-logo inline-flex h-10 w-fit items-center rounded-full px-3.5 leading-none transition-[background-color,border-color,box-shadow,opacity,filter] duration-200 motion-reduce:transition-none ${searchSiblingClass} ${pillCardClass}`}
            >
              <BrandLogo showMark={false} className="text-[1.35rem] tracking-tight text-[#f5f5f5]" />
            </Link>
            <div className="pointer-events-auto flex items-center gap-1.5">
              {!hideMobileSearch ? (
                <SearchHeaderAction
                  inputId="store-search-mobile"
                  phase={searchPhase}
                  query={searchQuery}
                  results={searchResults}
                  size={19}
                  onOpen={onSearch}
                  onQueryChange={onSearchQueryChange}
                  onClose={onSearchClose}
                  onQuickView={onQuickView}
                />
              ) : null}
              {!hideMobileBag ? (
                <div
                  className={`transition-[opacity,filter] duration-200 motion-reduce:transition-none ${searchSiblingClass}`}
                >
                  <HeaderAction label={`Shopping bag, ${cartCount} items`} onClick={onCart} count={cartCount}>
                    <StoreIcon name="bag" size={19} />
                  </HeaderAction>
                </div>
              ) : null}
              {!hideProfile ? (
                isLoggedIn ? (
                  <Link
                    href="/profile/"
                    aria-label={`${profileAvatar.displayName} — profile`}
                    tabIndex={isSearchActive ? -1 : undefined}
                    className={`store-header-avatar !bg-[#141414] font-serif text-[11.5px] italic leading-none tracking-[-0.02em] !text-white ${searchSiblingClass}`}
                  >
                    {profileAvatar.avatarUrl ? (
                      <Image
                        src={profileAvatar.avatarUrl}
                        alt={`${profileAvatar.displayName} profile photo`}
                        width={32}
                        height={32}
                        unoptimized
                        className="h-full w-full object-cover transition-transform duration-300 ease-out motion-reduce:transition-none"
                      />
                    ) : (
                      profileAvatar.initials
                    )}
                  </Link>
                ) : (
                  <Link
                    href="/profile/"
                    aria-label="Account — profile"
                    tabIndex={isSearchActive ? -1 : undefined}
                    className={`store-header-action transition-[opacity,filter] duration-200 motion-reduce:transition-none ${searchSiblingClass}`}
                  >
                    <StoreIcon name="user" size={19} />
                  </Link>
                )
              ) : null}
            </div>
          </header>
        </div>
      </div>

      {loginOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sign in to Classified"
          className="fixed inset-0 z-[70] hidden items-center justify-center bg-black/55 p-4 backdrop-blur-md lg:flex"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setLoginOpen(false);
            }
          }}
        >
          <div className="relative w-full max-w-md">
            <button
              type="button"
              aria-label="Close login dialog"
              onClick={() => setLoginOpen(false)}
              className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DEDCD5] bg-white/95 text-zinc-700 transition-colors hover:border-zinc-950 hover:text-zinc-950 dark:border-white/15 dark:bg-[#1a1a1a] dark:text-zinc-200 dark:hover:border-[#03bf93] dark:hover:text-white"
            >
              <StoreIcon name="close" size={16} />
            </button>
            <LoginForm onLoginSuccess={() => setLoginOpen(false)} />
          </div>
        </div>
      ) : null}
    </>
  );
}

function SearchHeaderAction({
  inputId,
  phase,
  query,
  results,
  size = 20,
  onOpen,
  onQueryChange,
  onClose,
  onQuickView,
}: {
  inputId: string;
  phase: "closed" | "open" | "closing";
  query: string;
  results: StoreProduct[];
  size?: number;
  onOpen: () => void;
  onQueryChange: (query: string) => void;
  onClose: () => void;
  onQuickView: (product: StoreProduct) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [suppressHover, setSuppressHover] = useState(false);
  const isExpanded = phase !== "closed";
  const trimmedQuery = query.trim();
  const visibleResults = trimmedQuery ? results.slice(0, 4) : [];

  useEffect(() => {
    if (phase !== "open") {
      const frame = window.requestAnimationFrame(() => {
        setActiveIndex(-1);
      });
      return () => window.cancelAnimationFrame(frame);
    }
    const focusTimer = setTimeout(() => {
      const input = inputRef.current;
      if (input && input.offsetParent !== null) {
        input.focus({ preventScroll: true });
      }
    }, 40);
    return () => clearTimeout(focusTimer);
  }, [phase]);

  function handleQueryUpdate(next: string) {
    setActiveIndex(-1);
    onQueryChange(next);
  }

  function handleSearchKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!visibleResults.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % visibleResults.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? visibleResults.length - 1 : prev - 1));
    } else if (event.key === "Enter") {
      const target =
        visibleResults[activeIndex] ?? (visibleResults.length === 1 ? visibleResults[0] : null);
      if (target) {
        event.preventDefault();
        onQuickView(target);
      }
    }
  }

  return (
    <div
      className="store-search-trigger"
      data-open={isExpanded ? "true" : "false"}
      data-suppress-hover={suppressHover ? "true" : "false"}
      onMouseLeave={() => setSuppressHover(false)}
    >
      <div className="store-search-pill">
        {isExpanded ? (
          <div
            role="search"
            aria-label="Search store products"
            onKeyDown={handleSearchKeyDown}
            className="flex h-full w-full items-center gap-2.5 pl-4 pr-1"
          >
            <StoreIcon
              name="search"
              size={16}
              className={`shrink-0 transition-colors ${query ? "text-[#03bf93]" : "text-zinc-400"}`}
            />
            <label htmlFor={inputId} className="sr-only">
              Search products
            </label>
            <input
              ref={inputRef}
              id={inputId}
              name="classified-storefront-search"
              type="text"
              inputMode="search"
              role="searchbox"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              data-form-type="other"
              value={query}
              onChange={(event) => handleQueryUpdate(event.target.value)}
              placeholder="Search pieces..."
              className="store-search-input h-full min-w-0 flex-1 bg-transparent text-[13px] tracking-[0.03em] text-white placeholder:text-zinc-400"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  handleQueryUpdate("");
                  inputRef.current?.focus();
                }}
                className="store-glass-chip shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium tracking-[0.04em] text-zinc-200"
              >
                Clear
              </button>
            ) : null}
            <button
              type="button"
              onClick={(event) => {
                event.currentTarget.blur();
                setSuppressHover(true);
                onClose();
              }}
              aria-label="Close search"
              className="store-glass-option inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-200"
            >
              <StoreIcon name="close" size={16} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            aria-label="Search"
            onClick={(event) => {
              event.currentTarget.blur();
              setSuppressHover(false);
              onOpen();
            }}
            className="store-search-pill-btn"
          >
            <span aria-hidden="true" className="store-search-pill-label">
              Search...
            </span>
            <span className="store-search-pill-icon">
              <StoreIcon name="search" size={size} />
            </span>
          </button>
        )}
      </div>

      {phase !== "closed" && trimmedQuery ? (
        <SearchResultsDropdown
          phase={phase}
          query={query}
          products={visibleResults}
          totalMatches={results.length}
          activeIndex={activeIndex}
          onActiveIndexChange={setActiveIndex}
          onQuickView={onQuickView}
          onSelectSuggestion={(term) => {
            handleQueryUpdate(term);
            inputRef.current?.focus();
          }}
        />
      ) : null}
    </div>
  );
}

function HeaderAction({
  label,
  onClick,
  count,
  children,
}: {
  label: string;
  onClick: () => void;
  count?: number;
  children: ReactNode;
}) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="store-header-action relative">
      {children}
      {count ? (
        <span className="store-cart-badge absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f5f5f5] px-1 text-[9px] font-bold text-[#080808]">
          {count > 9 ? "9+" : count}
        </span>
      ) : null}
    </button>
  );
}
