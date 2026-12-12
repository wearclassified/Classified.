"use client";

import Link from "next/link";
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
  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto grid max-w-md grid-cols-5 rounded-full border border-[#292929]/80 bg-[#080808]/80 px-2 shadow-lg backdrop-blur-md lg:hidden"
    >
      <Link href="/" className="store-bottom-nav-item">
        <StoreIcon name="home" size={19} />
        <span>Home</span>
      </Link>
      <Link href="/shop/" className="store-bottom-nav-item">
        <StoreIcon name="grid" size={19} />
        <span>Category</span>
      </Link>
      {onWishlist ? (
        <button
          type="button"
          onClick={onWishlist}
          aria-label={`Saved items, ${wishlistCount}`}
          aria-pressed={showWishlistOnly}
          className="store-bottom-nav-item relative"
        >
          <StoreIcon name="heart" size={19} />
          <span>Wish</span>
          {wishlistCount ? <NavCount count={wishlistCount} /> : null}
        </button>
      ) : (
        <Link href="/shop/" aria-label={`Saved items, ${wishlistCount}`} className="store-bottom-nav-item relative">
          <StoreIcon name="heart" size={19} />
          <span>Wish</span>
          {wishlistCount ? <NavCount count={wishlistCount} /> : null}
        </Link>
      )}
      {onCart ? (
        <button
          type="button"
          onClick={onCart}
          aria-label={`Shopping bag, ${cartCount} items`}
          className="store-bottom-nav-item relative"
        >
          <StoreIcon name="bag" size={19} />
          <span>Bag</span>
          {cartCount ? <NavCount count={cartCount} /> : null}
        </button>
      ) : (
        <Link href="/shop/" aria-label={`Shopping bag, ${cartCount} items`} className="store-bottom-nav-item relative">
          <StoreIcon name="bag" size={19} />
          <span>Bag</span>
          {cartCount ? <NavCount count={cartCount} /> : null}
        </Link>
      )}
      <Link href="/login/" className="store-bottom-nav-item">
        <StoreIcon name="user" size={19} />
        <span>Profile</span>
      </Link>
    </nav>
  );
}

function NavCount({ count }: { count: number }) {
  return (
    <span className="absolute right-[calc(50%-18px)] top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f5f5f5] px-1 text-[9px] font-bold text-[#080808]">
      {count > 9 ? "9+" : count}
    </span>
  );
}
