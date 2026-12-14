"use client";

import { useState, useEffect, useRef, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { AUTH_CHANGE_EVENT, getIsLoggedIn } from "@/features/auth/auth-session";
import { storeCategories, type StoreProduct } from "../data/catalog";
import { StoreIcon } from "./store-icon";
import { TopAnnouncementBar } from "./top-announcement-bar";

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

const navigation = [
  { label: "Collections", href: "/shop/" },
  { label: "New Drops", href: "/shop/#new-arrivals" },
  { label: "Members", href: "/membership/" },
  { label: "About", href: "/about/" },
];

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
  const [shopOpen, setShopOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const shopCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openShopMenu = () => {
    if (shopCloseTimerRef.current) {
      clearTimeout(shopCloseTimerRef.current);
      shopCloseTimerRef.current = null;
    }
    setShopOpen(true);
  };

  const scheduleCloseShopMenu = () => {
    if (shopCloseTimerRef.current) clearTimeout(shopCloseTimerRef.current);
    shopCloseTimerRef.current = setTimeout(() => {
      setShopOpen(false);
    }, 120);
  };
  const [searchPhase, setSearchPhase] = useState<"closed" | "open" | "closing">(
    searchOpen ? "open" : "closed",
  );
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
    const syncAuth = () => setIsLoggedIn(getIsLoggedIn());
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
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setLoginOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [loginOpen]);

  const pillCardClass = isScrolled
    ? "store-header-pill border border-[#292929]/80 shadow-lg backdrop-blur-md"
    : "border border-transparent bg-transparent shadow-none";

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (searchOpen) {
        setShopOpen(false);
        setSearchPhase("open");
        return;
      }
      setSearchPhase((prev) => (prev === "open" ? "closing" : prev));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [searchOpen]);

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

  const closeMobileMenu = () => setMobileMenuOpen(false);
  const showSearchBackdrop = searchPhase !== "closed";

  return (
    <>
      <div className="sticky top-0 z-40 w-full -mb-14 lg:-mb-[72px]">
        <TopAnnouncementBar />
        <div className="relative z-30">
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
                className={`pointer-events-auto inline-flex h-11 w-fit items-center rounded-full px-4 leading-none transition-all duration-300 ${pillCardClass}`}
              >
                <BrandLogo showMark={false} className="text-[1.65rem] tracking-tight text-[#f5f5f5]" />
              </Link>

              <nav
                aria-label="Main navigation"
                className={`pointer-events-auto relative flex h-11 items-center gap-1 rounded-full px-[3px] transition-all duration-300 ${pillCardClass}`}
              >
                <div
                  className="flex h-full items-center"
                  onMouseEnter={openShopMenu}
                  onMouseLeave={scheduleCloseShopMenu}
                >
                  <button
                    type="button"
                    aria-expanded={shopOpen}
                    aria-haspopup="true"
                    onClick={() => setShopOpen((open) => !open)}
                    className="store-nav-link inline-flex items-center"
                  >
                    Shop
                  </button>
                </div>
                {navigation.map((item) => (
                  <Link key={item.label} href={item.href} className="store-nav-link">
                    {item.label}
                  </Link>
                ))}
                {shopOpen ? (
                  <div
                    onMouseEnter={openShopMenu}
                    onMouseLeave={scheduleCloseShopMenu}
                    className="absolute left-1/2 top-[calc(100%+10px)] z-40 w-[min(92vw,760px)] -translate-x-1/2 rounded-2xl border border-zinc-200 bg-white/95 p-5 text-black shadow-2xl backdrop-blur-xl dark:border-[#262626] dark:bg-[#0c0c0c]/95 dark:text-[#f5f5f5]"
                  >
                    <div className="grid grid-cols-4 gap-4">
                      {storeCategories.map((category) => (
                        <div key={category.id} className="group flex flex-col">
                          <Link
                            href={`/collections/${category.id}/`}
                            onClick={() => setShopOpen(false)}
                            className="block overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 transition-colors group-hover:border-[#03bf93] dark:border-[#262626] dark:bg-[#141414]"
                          >
                            <div className="relative aspect-[4/3] w-full overflow-hidden">
                              <Image
                                src={category.image}
                                alt={category.imageAlt}
                                fill
                                unoptimized
                                sizes="180px"
                                className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                          </Link>
                          <Link
                            href={`/collections/${category.id}/`}
                            onClick={() => setShopOpen(false)}
                            className="mt-2.5 text-xs font-bold uppercase tracking-[0.12em] !text-[#0a0a0a] transition-colors hover:!text-[#03bf93] dark:!text-white dark:hover:!text-[#03bf93]"
                          >
                            {category.name}
                          </Link>
                          {category.subcategories ? (
                            <ul className="mt-1.5 space-y-1">
                              {category.subcategories.slice(0, 4).map((sub) => (
                                <li key={sub.id}>
                                  <Link
                                    href={`/collections/${category.id}/#${sub.id}`}
                                    onClick={() => setShopOpen(false)}
                                    className="block truncate text-[11px] text-zinc-600 transition-colors hover:text-black dark:text-[#a1a1aa] dark:hover:text-white"
                                  >
                                    {sub.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-[#262626]">
                      <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500 dark:text-[#737373]">
                        Drop 01 · Engineered Heavyweight Streetwear
                      </span>
                      <Link
                        href="/shop/"
                        onClick={() => setShopOpen(false)}
                        className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#03bf93] transition-opacity hover:opacity-80"
                      >
                        View All Collections →
                      </Link>
                    </div>
                  </div>
                ) : null}
              </nav>

              <div className="store-desktop-actions pointer-events-auto flex h-11 w-full items-center justify-end gap-2">
                <SearchHeaderAction
                  inputId="store-search-desktop"
                  phase={searchPhase}
                  query={searchQuery}
                  results={searchResults}
                  onOpen={onSearch}
                  onQueryChange={onSearchQueryChange}
                  onClose={onSearchClose}
                  onQuickView={onQuickView}
                />
                <HeaderAction label={`Shopping bag, ${cartCount} items`} onClick={onCart} count={cartCount}>
                  <StoreIcon name="bag" />
                </HeaderAction>
                {isLoggedIn ? (
                  <Link
                    href="/login/"
                    aria-label="Account — profile"
                    className="store-header-action"
                  >
                    <StoreIcon name="user" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    aria-label="Account — log in"
                    onClick={() => {
                      setShopOpen(false);
                      onSearchCloseRef.current();
                      setLoginOpen(true);
                    }}
                    className="store-header-action"
                  >
                    <StoreIcon name="user" />
                  </button>
                )}
              </div>
            </div>
          </header>

          <header
            data-scrolled={isScrolled ? "true" : "false"}
            className="store-header store-header-bar pointer-events-none relative z-30 flex h-14 items-center justify-between px-3.5 lg:hidden"
          >
            <Link
              href="/"
              aria-label="Classified home"
              className={`store-mobile-logo pointer-events-auto inline-flex h-10 w-fit items-center rounded-full px-3.5 leading-none transition-all duration-300 ${pillCardClass}`}
            >
              <BrandLogo showMark={false} className="text-[1.35rem] tracking-tight text-[#f5f5f5]" />
            </Link>
            <div className="pointer-events-auto flex items-center gap-1.5">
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
            </div>
          </header>
        </div>
      </div>

      {loginOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sign in to Classified"
          className="fixed inset-0 z-[70] hidden items-center justify-center bg-black/75 p-4 backdrop-blur-md lg:flex"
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
              className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#141414]/90 text-zinc-300 transition-colors hover:border-[#03bf93] hover:text-white"
            >
              <StoreIcon name="close" size={16} />
            </button>
            <LoginForm onLoginSuccess={() => setLoginOpen(false)} />
          </div>
        </div>
      ) : null}

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/70"
            onClick={closeMobileMenu}
          />
          <nav
            aria-label="Mobile navigation"
            className="store-drawer-panel absolute inset-y-0 left-0 flex w-[min(86vw,380px)] flex-col border-r border-[#292929] bg-[#101010] px-6 pb-[max(24px,env(safe-area-inset-bottom))] pt-5"
          >
            <div className="flex items-center justify-between border-b border-[#292929] pb-5">
              <BrandLogo className="text-2xl text-[#f5f5f5]" />
              <button type="button" className="store-header-action" onClick={closeMobileMenu} aria-label="Close menu">
                <StoreIcon name="close" />
              </button>
            </div>
            <p className="mt-8 text-[10px] font-medium uppercase tracking-[0.25em] text-[#737373]">
              Explore
            </p>
            <div className="mt-3 flex flex-col divide-y divide-[#292929]">
              {storeCategories.map((category) => (
                <div key={category.id} className="py-1">
                  <Link
                    href={`/collections/${category.id}/`}
                    onClick={closeMobileMenu}
                    className="store-glass-option -mx-3 block rounded-full px-3 py-3 text-sm uppercase tracking-[0.12em] text-[#f5f5f5]"
                  >
                    {category.name}
                  </Link>
                </div>
              ))}
              {navigation.map((item) => (
                <div key={item.label} className="py-1">
                  <Link
                    href={item.href}
                    onClick={closeMobileMenu}
                    className="store-glass-option -mx-3 block rounded-full px-3 py-3 text-sm uppercase tracking-[0.12em] text-[#f5f5f5]"
                  >
                    {item.label}
                  </Link>
                </div>
              ))}
            </div>
            <Link
              href="/login/"
              onClick={closeMobileMenu}
              className="mt-auto flex min-h-12 items-center justify-center gap-2 rounded-md border border-[#555] text-xs font-semibold uppercase tracking-[0.12em] text-white"
            >
              <StoreIcon name="user" size={17} />
              Account
            </Link>
          </nav>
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
    if (!results.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (event.key === "Enter") {
      const target = results[activeIndex] ?? (results.length === 1 ? results[0] : null);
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

      {phase !== "closed" ? (
        <SearchResultsDropdown
          phase={phase}
          query={query}
          products={results}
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
        <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f5f5f5] px-1 text-[9px] font-bold text-[#080808]">
          {count > 9 ? "9+" : count}
        </span>
      ) : null}
    </button>
  );
}
