"use client";

import { useState, useEffect, useRef, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { AUTH_CHANGE_EVENT, getIsLoggedIn } from "@/features/auth/auth-session";
import { storeCategories, type StoreProduct } from "../data/catalog";
import { getAvailableLinks, megaNavigation, type MegaNavId, type MegaNavLink } from "../data/navigation";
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
  const [hoveredLink, setHoveredLink] = useState<MegaNavLink | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const megaCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerContainerRef = useRef<HTMLDivElement>(null);

  const openMegaMenu = (id: MegaNavId) => {
    if (megaCloseTimerRef.current) {
      clearTimeout(megaCloseTimerRef.current);
      megaCloseTimerRef.current = null;
    }
    setActiveMegaId((prev) => {
      if (prev !== id) setHoveredLink(null);
      return id;
    });
  };

  const scheduleCloseMegaMenu = () => {
    if (megaCloseTimerRef.current) clearTimeout(megaCloseTimerRef.current);
    megaCloseTimerRef.current = setTimeout(() => {
      setActiveMegaId(null);
      setHoveredLink(null);
    }, 140);
  };

  const closeMegaMenu = () => {
    if (megaCloseTimerRef.current) {
      clearTimeout(megaCloseTimerRef.current);
      megaCloseTimerRef.current = null;
    }
    setActiveMegaId(null);
    setHoveredLink(null);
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
    if (!activeMegaId) return;
    function handlePointerDown(event: MouseEvent) {
      if (headerContainerRef.current && !headerContainerRef.current.contains(event.target as Node)) {
        closeMegaMenu();
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMegaMenu();
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeMegaId]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (searchOpen) {
        closeMegaMenu();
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
        <div ref={headerContainerRef} className="relative z-30">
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
                onMouseLeave={scheduleCloseMegaMenu}
                className={`pointer-events-auto relative flex h-11 items-center gap-1 rounded-full px-[3px] transition-all duration-300 ${pillCardClass}`}
              >
                {megaNavigation.map((item) => {
                  const isActive = activeMegaId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-expanded={isActive}
                      aria-haspopup="true"
                      onMouseEnter={() => openMegaMenu(item.id)}
                      onFocus={() => openMegaMenu(item.id)}
                      onClick={() => setActiveMegaId((prev) => (prev === item.id ? null : item.id))}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowDown") {
                          event.preventDefault();
                          openMegaMenu(item.id);
                        }
                      }}
                      className="store-nav-link cursor-pointer"
                    >
                      {item.label}
                    </button>
                  );
                })}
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
                      closeMegaMenu();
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

          {/* Full-Width Blurred Backdrop when Mega Menu is Open */}
          {activeMegaId ? (
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={closeMegaMenu}
              className="fixed inset-0 z-20 hidden cursor-pointer bg-black/45 backdrop-blur-md transition-opacity duration-200 lg:block"
            />
          ) : null}

          {/* Centered Luxury Editorial Desktop Mega Dropdown */}
          {(() => {
            const activeItem = megaNavigation.find((item) => item.id === activeMegaId) ?? null;
            return (
              <div
                onMouseEnter={() => {
                  if (activeMegaId) openMegaMenu(activeMegaId);
                }}
                onMouseLeave={scheduleCloseMegaMenu}
                aria-hidden={!activeItem}
                className={`store-mega-panel absolute left-1/2 top-[calc(100%+8px)] z-30 hidden w-[min(92vw,1160px)] -translate-x-1/2 rounded-2xl border transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none lg:block ${
                  activeItem
                    ? "pointer-events-auto translate-y-0 opacity-100"
                    : "pointer-events-none -translate-y-1.5 opacity-0 !border-transparent"
                }`}
              >
                {activeItem ? (
                  <div className="w-full px-8 pb-6 pt-8 xl:px-10">
                    {/* Editorial Headline & Subtitle */}
                    <div className="mb-7 border-b !border-[#262626] pb-5 dark:!border-zinc-200">
                      <h2 className="text-2xl font-bold tracking-[-0.025em] !text-white dark:!text-[#0a0a0a] xl:text-[1.75rem]">
                        {activeItem.headline}
                      </h2>
                      <p className="mt-1 text-xs tracking-[0.02em] !text-[#a1a1aa] dark:!text-zinc-600">
                        {activeItem.subtitle}
                      </p>
                    </div>

                    {/* Three-Section Layout: 25% / 25% / 50% with consistent height */}
                    <div className="grid min-h-[250px] grid-cols-[1fr_1fr_2fr] items-start gap-10 xl:gap-12">
                      {activeItem.columns.map((column) => {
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
                                    onClick={closeMegaMenu}
                                    onMouseEnter={() => setHoveredLink(link)}
                                    onMouseLeave={() => setHoveredLink(null)}
                                    onFocus={() => setHoveredLink(link)}
                                    className="relative inline-block py-0.5 text-[14px] font-normal tracking-[-0.01em] !text-[#e4e4e7] transition-colors duration-200 after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[#03bf93] after:transition-transform after:duration-200 hover:!text-[#03bf93] hover:after:scale-x-100 focus-visible:!text-[#03bf93] focus-visible:after:scale-x-100 motion-reduce:after:transition-none dark:!text-zinc-800 dark:hover:!text-[#03bf93]"
                                  >
                                    {link.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}

                      {/* Right Section (50%): Sharp Rectangular Editorial Visual (smooth crossfade on hover) */}
                      {(() => {
                        const displayImage = hoveredLink?.previewImage ?? activeItem.featuredImage;
                        const displayTitle = hoveredLink?.previewTitle ?? activeItem.featuredTitle;
                        const displayHref = hoveredLink?.href ?? activeItem.ctaHref;

                        const imageCandidates = Array.from(
                          new Map(
                            [
                              { src: activeItem.featuredImage, alt: activeItem.featuredImageAlt },
                              ...activeItem.columns.flatMap((col) =>
                                getAvailableLinks(col.links)
                                  .filter((l) => Boolean(l.previewImage))
                                  .map((l) => ({
                                    src: l.previewImage!,
                                    alt: l.previewAlt ?? activeItem.featuredImageAlt,
                                  })),
                              ),
                            ].map((entry) => [entry.src, entry]),
                          ).values(),
                        );

                        return (
                          <div className="flex flex-col">
                            <Link
                              href={displayHref}
                              onClick={closeMegaMenu}
                              className="group block overflow-hidden rounded-xl !bg-[#141414] dark:!bg-zinc-100"
                            >
                              <div className="relative aspect-[16/9] w-full overflow-hidden">
                                {imageCandidates.map((img) => {
                                  const isCurrent = img.src === displayImage;
                                  return (
                                    <Image
                                      key={img.src}
                                      src={img.src}
                                      alt={img.alt}
                                      fill
                                      loading="eager"
                                      decoding="async"
                                      unoptimized
                                      sizes="(max-width: 1280px) 45vw, 580px"
                                      className={`object-cover object-center transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                                        isCurrent
                                          ? "z-10 scale-100 opacity-100 group-hover:scale-[1.025]"
                                          : "pointer-events-none z-0 scale-[1.02] opacity-0"
                                      }`}
                                    />
                                  );
                                })}
                              </div>
                            </Link>
                            <div className="mt-3 flex items-baseline justify-between gap-4">
                              <span className="text-sm font-semibold tracking-[-0.01em] transition-opacity duration-200 !text-white dark:!text-[#0a0a0a]">
                                {displayTitle}
                              </span>
                              <Link
                                href={activeItem.ctaHref}
                                onClick={closeMegaMenu}
                                className="relative inline-block text-[11px] font-semibold uppercase tracking-[0.16em] !text-[#03bf93] after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[#03bf93] after:transition-transform after:duration-200 hover:after:scale-x-100"
                              >
                                {activeItem.ctaLabel}
                              </Link>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Bottom Signature */}
                    <div className="mt-7 flex items-center justify-between border-t !border-[#262626] pt-4 text-[10px] font-medium uppercase tracking-[0.22em] !text-[#8a8a8a] dark:!border-zinc-200 dark:!text-zinc-500">
                      <span>CLASSIFIED. / NOT FOR EVERYONE.</span>
                      <span className="font-mono">{activeItem.indexLabel}</span>
                    </div>
                  </div>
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

          {/* Full-Width Blurred Backdrop when Mega Menu is Open */}
          {activeMegaId ? (
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={closeMegaMenu}
              className="fixed inset-0 z-20 hidden cursor-pointer bg-black/45 backdrop-blur-md transition-opacity duration-200 lg:block"
            />
          ) : null}

          {/* Centered Luxury Editorial Desktop Mega Dropdown */}
          {(() => {
            const activeItem = megaNavigation.find((item) => item.id === activeMegaId) ?? null;
            return (
              <div
                onMouseEnter={() => {
                  if (activeMegaId) openMegaMenu(activeMegaId);
                }}
                onMouseLeave={scheduleCloseMegaMenu}
                aria-hidden={!activeItem}
                className={`store-mega-panel absolute left-1/2 top-[calc(100%+8px)] z-30 hidden w-[min(92vw,1160px)] -translate-x-1/2 rounded-2xl border transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none lg:block ${
                  activeItem
                    ? "pointer-events-auto translate-y-0 opacity-100"
                    : "pointer-events-none -translate-y-1.5 opacity-0 !border-transparent"
                }`}
              >
                {activeItem ? (
                  <div className="w-full px-8 pb-6 pt-8 xl:px-10">
                    {/* Editorial Headline & Subtitle */}
                    <div className="mb-7 border-b !border-[#262626] pb-5 dark:!border-zinc-200">
                      <h2 className="text-2xl font-bold tracking-[-0.025em] !text-white dark:!text-[#0a0a0a] xl:text-[1.75rem]">
                        {activeItem.headline}
                      </h2>
                      <p className="mt-1 text-xs tracking-[0.02em] !text-[#a1a1aa] dark:!text-zinc-600">
                        {activeItem.subtitle}
                      </p>
                    </div>

                    {/* Three-Section Layout: 25% / 25% / 50% with consistent height */}
                    <div className="grid min-h-[250px] grid-cols-[1fr_1fr_2fr] items-start gap-10 xl:gap-12">
                      {activeItem.columns.map((column) => {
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
                                    onClick={closeMegaMenu}
                                    onMouseEnter={() => setHoveredLink(link)}
                                    onMouseLeave={() => setHoveredLink(null)}
                                    onFocus={() => setHoveredLink(link)}
                                    className="relative inline-block py-0.5 text-[14px] font-normal tracking-[-0.01em] !text-[#e4e4e7] transition-colors duration-200 after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[#03bf93] after:transition-transform after:duration-200 hover:!text-[#03bf93] hover:after:scale-x-100 focus-visible:!text-[#03bf93] focus-visible:after:scale-x-100 motion-reduce:after:transition-none dark:!text-zinc-800 dark:hover:!text-[#03bf93]"
                                  >
                                    {link.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}

                      {/* Right Section (50%): Sharp Rectangular Editorial Visual (smooth crossfade on hover) */}
                      {(() => {
                        const displayImage = hoveredLink?.previewImage ?? activeItem.featuredImage;
                        const displayTitle = hoveredLink?.previewTitle ?? activeItem.featuredTitle;
                        const displayHref = hoveredLink?.href ?? activeItem.ctaHref;

                        const imageCandidates = Array.from(
                          new Map(
                            [
                              { src: activeItem.featuredImage, alt: activeItem.featuredImageAlt },
                              ...activeItem.columns.flatMap((col) =>
                                getAvailableLinks(col.links)
                                  .filter((l) => Boolean(l.previewImage))
                                  .map((l) => ({
                                    src: l.previewImage!,
                                    alt: l.previewAlt ?? activeItem.featuredImageAlt,
                                  })),
                              ),
                            ].map((entry) => [entry.src, entry]),
                          ).values(),
                        );

                        return (
                          <div className="flex flex-col">
                            <Link
                              href={displayHref}
                              onClick={closeMegaMenu}
                              className="group block overflow-hidden rounded-xl !bg-[#141414] dark:!bg-zinc-100"
                            >
                              <div className="relative aspect-[16/9] w-full overflow-hidden">
                                {imageCandidates.map((img) => {
                                  const isCurrent = img.src === displayImage;
                                  return (
                                    <Image
                                      key={img.src}
                                      src={img.src}
                                      alt={img.alt}
                                      fill
                                      loading="eager"
                                      decoding="async"
                                      unoptimized
                                      sizes="(max-width: 1280px) 45vw, 580px"
                                      className={`object-cover object-center transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                                        isCurrent
                                          ? "z-10 scale-100 opacity-100 group-hover:scale-[1.025]"
                                          : "pointer-events-none z-0 scale-[1.02] opacity-0"
                                      }`}
                                    />
                                  );
                                })}
                              </div>
                            </Link>
                            <div className="mt-3 flex items-baseline justify-between gap-4">
                              <span className="text-sm font-semibold tracking-[-0.01em] transition-opacity duration-200 !text-white dark:!text-[#0a0a0a]">
                                {displayTitle}
                              </span>
                              <Link
                                href={activeItem.ctaHref}
                                onClick={closeMegaMenu}
                                className="relative inline-block text-[11px] font-semibold uppercase tracking-[0.16em] !text-[#03bf93] after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[#03bf93] after:transition-transform after:duration-200 hover:after:scale-x-100"
                              >
                                {activeItem.ctaLabel}
                              </Link>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Bottom Signature */}
                    <div className="mt-7 flex items-center justify-between border-t !border-[#262626] pt-4 text-[10px] font-medium uppercase tracking-[0.22em] !text-[#8a8a8a] dark:!border-zinc-200 dark:!text-zinc-500">
                      <span>CLASSIFIED. / NOT FOR EVERYONE.</span>
                      <span className="font-mono">{activeItem.indexLabel}</span>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })()}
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
              {megaNavigation.map((item) => (
                <div key={item.id} className="py-1">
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
