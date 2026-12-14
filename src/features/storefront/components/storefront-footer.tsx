import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { CurrencySwitcher } from "./currency-switcher";
import { ThemeSwitcher } from "./theme-switcher";

const footerLinks = [
  {
    title: "Explore",
    links: [
      { label: "Shop all", href: "/shop/" },
      { label: "Categories", href: "/shop/#categories" },
      { label: "Our story", href: "/about/" },
      { label: "Size guide", href: "/size-guide/" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: "/login/" },
      { label: "Membership", href: "/membership/" },
      { label: "Contact", href: "/contact/" },
    ],
  },
  {
    title: "Help & policies",
    links: [
      { label: "FAQs", href: "/faq/" },
      { label: "Shipping & returns", href: "/shipping-returns/" },
      { label: "Return policy", href: "/shipping-returns/#return-policy" },
      { label: "Privacy", href: "/privacy/" },
      { label: "Terms", href: "/terms/" },
    ],
  },
  {
    title: "Social",
    links: [
      { label: "Instagram", href: "https://instagram.com", external: true },
      { label: "Facebook", href: "https://facebook.com", external: true },
      { label: "TikTok", href: "https://tiktok.com", external: true },
    ],
  },
];

export function StorefrontFooter({ hasMobileBottomNav = true }: { hasMobileBottomNav?: boolean }) {
  return (
    <footer
      className={`store-footer relative overflow-hidden border-t border-[#292929] bg-[#080808] text-[#f5f5f5] dark:border-zinc-200 dark:bg-white dark:text-black ${
        hasMobileBottomNav ? "pb-[calc(76px+env(safe-area-inset-bottom))] lg:pb-0" : "pb-0"
      }`}
    >
      <div className="relative z-10 mx-auto w-full px-5 pb-2 pt-10 sm:px-8 sm:pt-14 lg:px-12 lg:pt-16">
        {/* Top Row: Brand on left, 4 Link Columns on right */}
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:gap-12">
          <div className="max-w-xs">
            <Link href="/" aria-label="Classified home" className="inline-flex w-fit items-center leading-none">
              <BrandLogo className="text-2xl text-[#f5f5f5] dark:text-black sm:text-[1.65rem]" />
            </Link>
            <p className="mt-3 text-xs leading-5 text-[#929292] dark:text-zinc-600">
              Independent style. Intentional design. Built for those who move different.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-4 sm:gap-x-10 lg:gap-x-14">
            {footerLinks.map((group) => (
              <div key={group.title}>
                <h2 className="text-[11px] font-semibold tracking-[0.04em] text-[#ededed] dark:text-black">
                  {group.title}
                </h2>
                <ul className="mt-3 space-y-2">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      {"external" in link && link.external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-7 items-center text-xs text-[#9b9b9b] transition-colors hover:text-white dark:text-zinc-600 dark:hover:text-black"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="inline-flex min-h-7 items-center text-xs text-[#9b9b9b] transition-colors hover:text-white dark:text-zinc-600 dark:hover:text-black"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Middle Metadata Row */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 text-center text-[10px] tracking-[0.04em] text-[#9b9b9b] dark:text-zinc-600 sm:mt-14 sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} Classified. All rights reserved.</p>
          <ThemeSwitcher />
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link href="/shipping-returns/#return-policy" className="transition-colors hover:text-white dark:hover:text-black">
              Return Policy
            </Link>
            <Link href="/privacy/" className="transition-colors hover:text-white dark:hover:text-black">
              Privacy
            </Link>
            <Link href="/terms/" className="transition-colors hover:text-white dark:hover:text-black">
              Terms
            </Link>
            <CurrencySwitcher />
          </div>
        </div>
      </div>

      {/* Bottom Oversized Emerald-Faded Wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden px-3 pt-3 sm:px-6 sm:pt-4 lg:px-10"
      >
        <p className="mx-auto w-full text-center font-black uppercase leading-[0.82] tracking-[-0.04em] text-[clamp(3.3rem,17.2vw,16.5rem)] bg-gradient-to-b from-[#03bf93] via-[#03bf93]/75 to-transparent bg-clip-text text-transparent [mask-image:radial-gradient(ellipse_78%_90%_at_50%_62%,black_32%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_78%_90%_at_50%_62%,black_32%,transparent_100%)]">
          CLASSIFIED.
        </p>
      </div>
    </footer>
  );
}
