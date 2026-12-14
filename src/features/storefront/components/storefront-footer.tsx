import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { CurrencySwitcher } from "./currency-switcher";
import { SectionReveal } from "./section-reveal";
import { ThemeSwitcher } from "./theme-switcher";

type FooterLink = {
  label: string;
  href: string;
  external?: boolean;
  icon?: "instagram" | "facebook" | "tiktok" | "youtube";
};

type FooterGroup = {
  title: string;
  links: FooterLink[];
};

const footerLinks: FooterGroup[] = [
  {
    title: "Explore",
    links: [
      { label: "Shop All", href: "/shop/" },
      { label: "Categories", href: "/shop/#categories" },
      { label: "Our Story", href: "/about/" },
      { label: "Size Guide", href: "/size-guide/" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign In", href: "/login/" },
      { label: "Membership", href: "/membership/" },
      { label: "Contact", href: "/contact/" },
    ],
  },
  {
    title: "Help & policies",
    links: [
      { label: "FAQs", href: "/faq/" },
      { label: "Shipping & Returns", href: "/shipping-returns/" },
      { label: "Return Policy", href: "/shipping-returns/#return-policy" },
      { label: "Privacy", href: "/privacy/" },
      { label: "Terms", href: "/terms/" },
    ],
  },
  {
    title: "Follow us",
    links: [
      { label: "Instagram", href: "https://instagram.com", external: true, icon: "instagram" },
      { label: "Facebook", href: "https://facebook.com", external: true, icon: "facebook" },
      { label: "TikTok", href: "https://tiktok.com", external: true, icon: "tiktok" },
      { label: "YouTube", href: "https://youtube.com", external: true, icon: "youtube" },
    ],
  },
];

function SocialIcon({ name }: { name: NonNullable<FooterLink["icon"]> }) {
  const shared = "h-4 w-4 shrink-0 text-[#b0b0b0] transition-colors group-hover:text-white dark:text-zinc-600 dark:group-hover:text-black";

  switch (name) {
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={shared}>
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={shared}>
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={shared}>
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={shared}>
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3v6z" />
        </svg>
      );
  }
}

export function StorefrontFooter({ hasMobileBottomNav = true }: { hasMobileBottomNav?: boolean }) {
  return (
    <footer
      className={`store-footer relative overflow-hidden border-t border-[#292929] bg-[#080808] text-[#f5f5f5] dark:border-zinc-200 dark:bg-white dark:text-black ${
        hasMobileBottomNav ? "pb-[calc(76px+env(safe-area-inset-bottom))] lg:pb-0" : "pb-0"
      }`}
    >
      <div className="relative z-10 mx-auto w-full px-5 pb-2 pt-10 sm:px-8 sm:pt-12 lg:px-10 lg:pt-14 xl:px-12 xl:pt-16">
        {/* Top Row: Brand on left, Preferences & 4 Link Columns on right */}
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-start lg:gap-8 xl:gap-14">
          <div className="w-full max-w-sm lg:max-w-xs xl:max-w-sm">
            <Link href="/" aria-label="Classified home" className="inline-flex w-fit items-center leading-none">
              <BrandLogo
                showMark={false}
                className="text-[2.15rem] tracking-[-0.02em] text-[#f5f5f5] dark:text-black sm:text-[2.6rem] lg:text-[2.75rem] xl:text-[3.1rem]"
              />
            </Link>
            <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.3em] text-[#b3b3b3] dark:text-zinc-600 sm:text-[11px] xl:text-[13px]">
              NOT FOR EVERYONE.
            </p>
            <div aria-hidden="true" className="mt-4 h-[2.5px] w-9 bg-[#03bf93] sm:mt-5" />
            <p className="mt-4 font-serif text-[13px] italic leading-relaxed text-[#a8a8a8] dark:text-zinc-600 sm:mt-5 sm:text-sm xl:text-base">
              An independent streetwear label crafting heavyweight essentials for the culture.
            </p>
          </div>

          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-8 xl:gap-12">
            <div className="flex flex-col items-start">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#ededed] dark:text-black">
                Preferences
              </h2>
              <div className="mt-3.5 flex flex-row flex-wrap items-center gap-4 lg:mt-4 lg:flex-col lg:items-start lg:gap-3">
                <ThemeSwitcher />
                <CurrencySwitcher />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 sm:gap-x-8 lg:gap-x-8 xl:gap-x-12">
              {footerLinks.map((group) => (
                <div key={group.title}>
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#ededed] dark:text-black">
                    {group.title}
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {group.links.map((link) => (
                      <li key={link.label}>
                        {link.external ? (
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex min-h-7 items-center gap-2.5 text-[13px] text-[#b0b0b0] transition-colors hover:text-white dark:text-zinc-600 dark:hover:text-black"
                          >
                            {link.icon && <SocialIcon name={link.icon} />}
                            <span>{link.label}</span>
                          </a>
                        ) : (
                          <Link
                            href={link.href}
                            className="inline-flex min-h-7 items-center text-[13px] text-[#b0b0b0] transition-colors hover:text-white dark:text-zinc-600 dark:hover:text-black"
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
        </div>

        {/* Middle Metadata Row */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 text-center text-[10px] tracking-[0.04em] text-[#9b9b9b] dark:text-zinc-600 sm:mt-14 sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} Classified. All rights reserved.</p>
        </div>
      </div>

      {/* Bottom Oversized Emerald-Faded Wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden px-3 pt-2 sm:px-8 sm:pt-4 lg:px-10 xl:px-12"
      >
        <SectionReveal delayMs={80}>
          <svg
            viewBox="0 0 1200 185"
            className="block h-auto w-full overflow-visible"
            preserveAspectRatio="xMidYMax meet"
          >
          <defs>
            <linearGradient id="footer-wordmark-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#03bf93" stopOpacity="1" />
              <stop offset="65%" stopColor="#03bf93" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#03bf93" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="footer-wordmark-shimmer" x1="0" y1="0" x2="1" y2="0.15">
              <stop offset="0%" stopColor="#86ffe0" stopOpacity="0" />
              <stop offset="42%" stopColor="#86ffe0" stopOpacity="0" />
              <stop offset="50%" stopColor="#a7ffea" stopOpacity="0.48" />
              <stop offset="58%" stopColor="#86ffe0" stopOpacity="0" />
              <stop offset="100%" stopColor="#86ffe0" stopOpacity="0" />
              <animateTransform
                attributeName="gradientTransform"
                type="translate"
                from="-1 0"
                to="2 0"
                dur="6.5s"
                repeatCount="indefinite"
              />
            </linearGradient>
            <linearGradient id="footer-wordmark-side-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="22%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="78%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
            </linearGradient>
            <mask id="footer-wordmark-side-fade">
              <rect x="0" y="0" width="1200" height="185" fill="url(#footer-wordmark-side-grad)" />
            </mask>
          </defs>
          <text
            x="600"
            y="162"
            textAnchor="middle"
            textLength="1190"
            lengthAdjust="spacing"
            fill="url(#footer-wordmark-fade)"
            mask="url(#footer-wordmark-side-fade)"
            className="font-black uppercase"
            style={{ fontSize: "176px", fontWeight: 900, letterSpacing: "0.01em" }}
          >
            CLASSIFIED.
          </text>
          <text
            x="600"
            y="162"
            textAnchor="middle"
            textLength="1190"
            lengthAdjust="spacing"
            fill="url(#footer-wordmark-shimmer)"
            mask="url(#footer-wordmark-side-fade)"
            className="font-black uppercase"
            style={{ fontSize: "176px", fontWeight: 900, letterSpacing: "0.01em" }}
          >
            CLASSIFIED.
          </text>
          </svg>
        </SectionReveal>
      </div>
    </footer>
  );
}
