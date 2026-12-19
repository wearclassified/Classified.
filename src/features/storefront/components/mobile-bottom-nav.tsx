"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAvailableLinks, megaNavigation, type MegaNavId } from "../data/navigation";
import { StoreIcon } from "./store-icon";

type MobileBottomNavProps = {
  wishlistCount?: number;
  showWishlistOnly?: boolean;
  cartCount?: number;
  onWishlist?: () => void;
  onCart?: () => void;
};

export function MobileBottomNav({
  wishlistCount = 0,
  showWishlistOnly = false,
  cartCount = 0,
  onWishlist,
  onCart,
}: MobileBottomNavProps) {
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<MegaNavId | null>(null);

  useEffect(() => {
    if (!categoryOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setCategoryOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [categoryOpen]);

  const closePanel = () => {
    setCategoryOpen(false);
    setExpandedId(null);
  };

  return (
    <>
      {/* Full-Screen Mobile Category Navigation Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Category navigation"
        aria-hidden={!categoryOpen}
        className={`fixed inset-0 z-20 overflow-y-auto overflow-x-hidden px-6 pt-20 pb-[calc(96px+env(safe-area-inset-bottom))] transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden ${
          categoryOpen
            ? "pointer-events-auto translate-y-0 opacity-100 !bg-[#080808] !text-[#f5f5f5] dark:!bg-white dark:!text-[#0a0a0a]"
            : "pointer-events-none translate-y-2 opacity-0"
        }`}
      >
        <div className="mx-auto max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] !text-[#737373] dark:!text-zinc-500">
              Navigation
            </span>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Close navigation"
              className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center !text-[#a1a1aa] transition-colors hover:!text-[#03bf93] dark:!text-zinc-500 dark:hover:!text-[#03bf93]"
            >
              <StoreIcon name="close" size={18} />
            </button>
          </div>

          <div className="divide-y !divide-[#1f1f1f] dark:!divide-zinc-200">
            {megaNavigation.map((item) => {
              const isExpanded = expandedId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedId((prev) => (prev === item.id ? null : item.id))}
                    className={`flex min-h-14 w-full cursor-pointer items-center justify-between py-3 text-left text-xl font-semibold tracking-[-0.02em] transition-colors duration-150 ${
                      isExpanded
                        ? "!text-[#03bf93]"
                        : "!text-[#f5f5f5] hover:!text-[#03bf93] dark:!text-[#0a0a0a] dark:hover:!text-[#03bf93]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={`text-sm font-normal transition-transform duration-200 ${
                        isExpanded ? "rotate-45 !text-[#03bf93]" : "!text-[#737373] dark:!text-zinc-400"
                      }`}
                    >
                      +
                    </span>
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="space-y-6 pb-6 pt-1">
                        {item.columns.map((column) => {
                          const links = getAvailableLinks(column.links);
                          return (
                            <div key={column.title}>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] !text-[#737373] dark:!text-zinc-500">
                                {column.title}
                              </p>
                              <ul className="mt-2.5 space-y-1">
                                {links.map((link) => (
                                  <li key={link.label}>
                                    <Link
                                      href={link.href}
                                      onClick={closePanel}
                                      className="flex min-h-10 items-center text-[15px] !text-[#d4d4d4] transition-colors hover:!text-[#03bf93] dark:!text-zinc-700 dark:hover:!text-[#03bf93]"
                                    >
                                      {link.label}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Preserved Fixed Bottom Navigation */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto grid max-w-md grid-cols-5 rounded-full border border-[#292929]/80 bg-[#080808]/80 px-2 shadow-lg backdrop-blur-md lg:hidden"
      >
        <Link href="/" onClick={closePanel} className="store-bottom-nav-item">
          <StoreIcon name="home" size={19} />
          <span>Home</span>
        </Link>
        <button
          type="button"
          aria-expanded={categoryOpen}
          onClick={() => setCategoryOpen((prev) => !prev)}
          className={`store-bottom-nav-item cursor-pointer ${categoryOpen ? "!text-[#03bf93]" : ""}`}
        >
          <StoreIcon name="grid" size={19} />
          <span>Category</span>
        </button>
        {onWishlist ? (
          <button
            type="button"
            onClick={() => {
              closePanel();
              onWishlist();
            }}
            aria-label={`Saved items, ${wishlistCount}`}
            aria-pressed={showWishlistOnly}
            className="store-bottom-nav-item relative"
          >
            <StoreIcon name="heart" size={19} />
            <span>Wish</span>
            {wishlistCount ? <NavCount count={wishlistCount} /> : null}
          </button>
        ) : (
          <Link href="/shop/" onClick={closePanel} aria-label={`Saved items, ${wishlistCount}`} className="store-bottom-nav-item relative">
            <StoreIcon name="heart" size={19} />
            <span>Wish</span>
            {wishlistCount ? <NavCount count={wishlistCount} /> : null}
          </Link>
        )}
        {onCart ? (
          <button
            type="button"
            onClick={() => {
              closePanel();
              onCart();
            }}
            aria-label={`Shopping bag, ${cartCount} items`}
            className="store-bottom-nav-item relative"
          >
            <StoreIcon name="bag" size={19} />
            <span>Bag</span>
            {cartCount ? <NavCount count={cartCount} /> : null}
          </button>
        ) : (
          <Link href="/shop/" onClick={closePanel} aria-label={`Shopping bag, ${cartCount} items`} className="store-bottom-nav-item relative">
            <StoreIcon name="bag" size={19} />
            <span>Bag</span>
            {cartCount ? <NavCount count={cartCount} /> : null}
          </Link>
        )}
        <Link href="/login/" onClick={closePanel} className="store-bottom-nav-item">
          <StoreIcon name="user" size={19} />
          <span>Profile</span>
        </Link>
      </nav>
    </>
  );
}

function NavCount({ count }: { count: number }) {
  return (
    <span className="absolute right-[calc(50%-18px)] top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f5f5f5] px-1 text-[9px] font-bold text-[#080808]">
      {count > 9 ? "9+" : count}
    </span>
  );
}
