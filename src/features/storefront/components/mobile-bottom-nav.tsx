"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  const pathname = usePathname();

  const isHomeActive = pathname === "/" && !showWishlistOnly;
  const isCategoryActive =
    pathname.startsWith("/categories") || pathname.startsWith("/collections");
  const isBagActive = pathname.startsWith("/cart") || pathname.startsWith("/checkout");
  const isProfileActive =
    pathname.startsWith("/login") ||
    pathname.startsWith("/account") ||
    pathname.startsWith("/profile");

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto grid max-w-md grid-cols-5 rounded-full border !border-[#262626] !bg-[#080808] px-2 shadow-lg dark:!border-zinc-200 dark:!bg-white lg:hidden"
    >
      <Link
        href="/"
        className={`store-bottom-nav-item ${isHomeActive ? "!text-[#03bf93]" : ""}`}
      >
        <StoreIcon name="home" size={19} />
        <span>Home</span>
      </Link>
      <Link
        href="/categories/"
        className={`store-bottom-nav-item ${isCategoryActive ? "!text-[#03bf93]" : ""}`}
      >
        <StoreIcon name="grid" size={19} />
        <span>Category</span>
      </Link>
      {onWishlist ? (
        <button
          type="button"
          onClick={onWishlist}
          aria-label={`Saved items, ${wishlistCount}`}
          aria-pressed={showWishlistOnly}
          className={`store-bottom-nav-item relative ${showWishlistOnly ? "!text-[#03bf93]" : ""}`}
        >
          <StoreIcon name="heart" size={19} />
          <span>Wish</span>
          {wishlistCount ? <NavCount count={wishlistCount} /> : null}
        </button>
      ) : (
        <Link
          href="/shop/"
          aria-label={`Saved items, ${wishlistCount}`}
          className={`store-bottom-nav-item relative ${showWishlistOnly ? "!text-[#03bf93]" : ""}`}
        >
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
          className={`store-bottom-nav-item relative ${isBagActive ? "!text-[#03bf93]" : ""}`}
        >
          <StoreIcon name="bag" size={19} />
          <span>Bag</span>
          {cartCount ? <NavCount count={cartCount} /> : null}
        </button>
      ) : (
        <Link
          href="/shop/"
          aria-label={`Shopping bag, ${cartCount} items`}
          className={`store-bottom-nav-item relative ${isBagActive ? "!text-[#03bf93]" : ""}`}
        >
          <StoreIcon name="bag" size={19} />
          <span>Bag</span>
          {cartCount ? <NavCount count={cartCount} /> : null}
        </Link>
      )}
      <Link
        href="/login/"
        className={`store-bottom-nav-item ${isProfileActive ? "!text-[#03bf93]" : ""}`}
      >
        <StoreIcon name="user" size={19} />
        <span>Profile</span>
      </Link>
    </nav>
  );
}

function NavCount({ count }: { count: number }) {
  return (
    <span className="absolute right-[calc(50%-18px)] top-1 flex h-4 min-w-4 items-center justify-center rounded-full !bg-white px-1 text-[9px] font-bold !text-[#080808] dark:!bg-[#080808] dark:!text-white">
      {count > 9 ? "9+" : count}
    </span>
  );
}
