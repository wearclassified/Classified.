"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { StoreIcon } from "./store-icon";

type MobileBottomNavProps = {
  cartCount?: number;
  cartOpen?: boolean;
  onCart?: () => void;
};

export function MobileBottomNav({
  cartCount = 0,
  cartOpen = false,
  onCart,
}: MobileBottomNavProps) {
  const rawPathname = usePathname() ?? "";
  const pathname = rawPathname === "/" ? "/" : rawPathname.replace(/\/+$/, "");

  const isHomeActive = pathname === "/" && !cartOpen;
  const isCategoryActive =
    !cartOpen && (pathname.startsWith("/categories") || pathname.startsWith("/collections"));
  const isStreetsActive = !cartOpen && pathname.startsWith("/streets");
  const isShopFallbackActive = !cartOpen && !onCart && pathname === "/shop";
  const isBagActive = cartOpen || isShopFallbackActive;
  const isProfileActive =
    !cartOpen && (pathname.startsWith("/login") || pathname.startsWith("/dashboard"));

  const bagItemLabel = `${cartCount} ${cartCount === 1 ? "item" : "items"}`;
  const bagAriaLabel = onCart
    ? `Shopping bag, ${bagItemLabel}`
    : cartCount > 0
      ? `Browse shop (${bagItemLabel} in bag)`
      : "Browse shop";

  const scrollTopIfCurrent = (matches: boolean) => {
    if (matches) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto grid max-w-md grid-cols-5 rounded-full border !border-[#262626] !bg-[#080808] px-2 shadow-lg dark:!border-zinc-200 dark:!bg-white lg:hidden"
    >
      <Link
        href="/"
        prefetch={false}
        aria-current={isHomeActive ? "page" : undefined}
        onClick={() => scrollTopIfCurrent(pathname === "/")}
        className="store-bottom-nav-item w-full"
      >
        <StoreIcon
          name="home"
          size={19}
          className={isHomeActive ? "text-[#028a6a] dark:text-[#027559]" : ""}
        />
        <span className="whitespace-nowrap">Home</span>
      </Link>
      <Link
        href="/categories/"
        prefetch={false}
        aria-current={isCategoryActive ? "page" : undefined}
        onClick={() => scrollTopIfCurrent(pathname === "/categories")}
        className="store-bottom-nav-item w-full"
      >
        <StoreIcon
          name="grid"
          size={19}
          className={isCategoryActive ? "text-[#028a6a] dark:text-[#027559]" : ""}
        />
        <span className="whitespace-nowrap">Category</span>
      </Link>
      <Link
        href="/streets/"
        prefetch={false}
        aria-current={isStreetsActive ? "page" : undefined}
        onClick={() => scrollTopIfCurrent(pathname === "/streets")}
        className="store-bottom-nav-item w-full"
      >
        <StoreIcon
          name="streets"
          size={17}
          className={isStreetsActive ? "text-[#028a6a] dark:text-[#027559]" : ""}
        />
        <span className="whitespace-nowrap">Streets</span>
      </Link>
      {onCart ? (
        <button
          type="button"
          onClick={onCart}
          aria-label={bagAriaLabel}
          aria-expanded={cartOpen}
          className="store-bottom-nav-item relative w-full"
        >
          <StoreIcon
            name="bag"
            size={19}
            className={isBagActive ? "text-[#028a6a] dark:text-[#027559]" : ""}
          />
          <span className="whitespace-nowrap">Bag</span>
          {cartCount ? <NavCount count={cartCount} /> : null}
        </button>
      ) : (
        <Link
          href="/shop/"
          prefetch={false}
          aria-label={bagAriaLabel}
          aria-current={isShopFallbackActive ? "page" : undefined}
          onClick={() => scrollTopIfCurrent(pathname === "/shop")}
          className="store-bottom-nav-item relative w-full"
        >
          <StoreIcon
            name="bag"
            size={19}
            className={isBagActive ? "text-[#028a6a] dark:text-[#027559]" : ""}
          />
          <span className="whitespace-nowrap">Bag</span>
          {cartCount ? <NavCount count={cartCount} /> : null}
        </Link>
      )}
      <Link
        href="/login/"
        prefetch={false}
        aria-current={isProfileActive ? "page" : undefined}
        onClick={() => scrollTopIfCurrent(pathname === "/login")}
        className="store-bottom-nav-item w-full"
      >
        <StoreIcon
          name="user"
          size={19}
          className={isProfileActive ? "text-[#028a6a] dark:text-[#027559]" : ""}
        />
        <span className="whitespace-nowrap">Profile</span>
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
