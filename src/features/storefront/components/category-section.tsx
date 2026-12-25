import Link from "next/link";
import type { ReactNode } from "react";
import { Unbounded } from "next/font/google";
import { homeCategories } from "../data/home-catalog";

const categoryDisplayFont = Unbounded({
  subsets: ["latin"],
  weight: "800",
  display: "swap",
  preload: false,
});

type ShowcaseCardProps = {
  title: string;
  image: string;
  imageSrcSet?: string;
  imageAvifSrcSet?: string;
  imageAlt: string;
  imageClassName?: string;
  promoLabel?: string;
  themeAwareBg?: boolean;
  allowTitleWrap?: boolean;
  loading?: "eager" | "lazy";
  sizes?: string;
  priority?: boolean;
  href?: string;
  onClick?: () => void;
};

const SHOWCASE_CARD_CLASSNAME =
  "card-green-hover group relative block w-full aspect-[4/5] cursor-pointer overflow-hidden rounded-lg border border-[#262626] bg-[#101010] text-left transition-colors duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#03bf93] motion-reduce:transition-none";

const THEME_AWARE_CARD_CLASSNAME =
  "card-green-hover group relative block w-full aspect-[4/5] cursor-pointer overflow-hidden rounded-lg border border-zinc-200 bg-white text-left transition-colors duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] motion-reduce:transition-none dark:border-[#262626] dark:bg-[#080808] dark:focus-visible:ring-[#03bf93]";

/**
 * Full-bleed 4:5 portrait editorial card shared across category and
 * subcategory grids.
 */
export function EditorialShowcaseCard({
  title,
  image,
  imageSrcSet,
  imageAvifSrcSet,
  imageAlt,
  imageClassName = "object-center group-hover:scale-[1.045]",
  promoLabel,
  themeAwareBg = false,
  allowTitleWrap = false,
  loading = "lazy",
  priority = false,
  sizes = "(max-width: 1023px) 49vw, 24vw",
  href,
  onClick,
}: ShowcaseCardProps) {
  const cardClassName = themeAwareBg ? THEME_AWARE_CARD_CLASSNAME : SHOWCASE_CARD_CLASSNAME;
  const resolvedImageClassName = imageClassName.includes("group-hover:scale-")
    ? imageClassName
    : `${imageClassName} group-hover:scale-[1.045]`;
  const imgClassName = `rounded-lg object-cover transition-transform duration-500 ease-out motion-reduce:transition-none ${resolvedImageClassName}`;
  const content = (
    <>
      {imageAvifSrcSet ? (
        <picture className="absolute inset-0 block h-full w-full">
          <source type="image/avif" srcSet={imageAvifSrcSet} sizes={sizes} />
          <img
            src={image}
            srcSet={imageSrcSet}
            sizes={sizes}
            alt={imageAlt}
            loading={priority ? "eager" : loading}
            fetchPriority={priority ? "high" : "low"}
            decoding="async"
            className={`absolute inset-0 h-full w-full ${imgClassName}`}
          />
        </picture>
      ) : imageSrcSet ? (
        <img
          src={image}
          srcSet={imageSrcSet}
          sizes={sizes}
          alt={imageAlt}
          loading={priority ? "eager" : loading}
          fetchPriority={priority ? "high" : "low"}
          decoding="async"
          className={`absolute inset-0 h-full w-full ${imgClassName}`}
        />
      ) : (
        <img
          src={image}
          alt={imageAlt}
          loading={priority ? "eager" : loading}
          fetchPriority={priority ? "high" : "low"}
          decoding="async"
          sizes={sizes}
          className={`absolute inset-0 h-full w-full ${imgClassName}`}
        />
      )}

      {/* Top & bottom readability scrims (skipped on themeAwareBg to avoid whitish wash) */}
      {!themeAwareBg ? (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-lg ${
            promoLabel
              ? "bg-[linear-gradient(180deg,rgba(0,0,0,0.74)_0%,rgba(0,0,0,0.14)_36%,rgba(0,0,0,0.08)_64%,rgba(0,0,0,0.82)_100%)]"
              : "bg-[linear-gradient(180deg,rgba(0,0,0,0.72)_0%,rgba(0,0,0,0.08)_34%,rgba(0,0,0,0.04)_70%,rgba(0,0,0,0.45)_100%)]"
          }`}
        />
      ) : null}

      {/* Top Centered Extended Display Title */}
      <span
        className={`${categoryDisplayFont.className} pointer-events-none absolute inset-x-1.5 top-3 z-10 text-center font-extrabold uppercase tracking-[0.02em] sm:inset-x-2 sm:top-4 ${
          themeAwareBg
            ? "text-[#0a0a0a] [text-shadow:0_1px_8px_rgba(255,255,255,0.95)] dark:text-white dark:[text-shadow:0_2px_10px_rgba(0,0,0,0.9)]"
            : "text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]"
        } ${
          allowTitleWrap
            ? "text-balance leading-[1.15] text-[clamp(0.62rem,2.6vw,0.96rem)] sm:text-[clamp(0.84rem,2vw,1.08rem)] lg:text-[clamp(0.74rem,0.98vw,1.02rem)]"
            : "whitespace-nowrap text-[clamp(0.7rem,3.05vw,1.08rem)] sm:text-[clamp(0.95rem,2.3vw,1.18rem)] lg:text-[clamp(0.84rem,1.12vw,1.15rem)]"
        }`}
      >
        {title}
      </span>

      {/* Optional Bottom Promo Label */}
      {promoLabel ? (
        <span
          className={`pointer-events-none absolute bottom-2.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[8.5px] font-medium uppercase leading-none tracking-[0.18em] backdrop-blur-sm sm:bottom-3 sm:px-3 sm:py-1 sm:text-[10px] ${
            themeAwareBg
              ? "border-black/10 bg-white/80 text-[#027559] dark:border-white/15 dark:bg-black/65 dark:text-[#03bf93]"
              : "border-white/15 bg-black/60 text-[#03bf93]"
          }`}
        >
          {promoLabel}
        </span>
      ) : null}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={cardClassName}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={cardClassName}>
      {content}
    </button>
  );
}

/**
 * Responsive 2-col / 4-col edge-aligned showcase grid shared with homepage categories.
 */
export function EditorialShowcaseGrid({
  id,
  ariaLabel,
  className = "py-6 sm:py-8 lg:py-10",
  heading,
  children,
}: {
  id?: string;
  ariaLabel: string;
  className?: string;
  heading?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-label={ariaLabel}
      className={`mx-auto w-full px-4 sm:px-8 lg:px-16 ${className}`}
    >
      {heading}
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4 lg:gap-8">{children}</div>
    </section>
  );
}

/**
 * Four-tile editorial category grid rendered directly after the hero
 * and above Latest Drops.
 */
export function CategorySection() {
  return (
    <EditorialShowcaseGrid
      id="categories"
      ariaLabel="Classified. Standards"
      className="py-6 sm:py-8 lg:py-10"
      heading={
        <h2
          id="classified-standards-heading"
          className="mb-7 text-center text-xl font-extrabold italic tracking-[-0.02em] text-[#f5f5f5] sm:mb-8 sm:text-2xl lg:text-[1.75rem]"
        >
          Classified. <span className="text-[#027559] dark:text-[#03bf93]">Standards</span>
        </h2>
      }
    >
      {homeCategories.map((category) => {
        const imageSrcSet =
          category.id === "tees"
            ? "/images/category-tees-cutout-320.webp 320w, /images/category-tees-cutout-420.webp 420w, /images/category-tees-cutout.webp 720w"
            : category.id === "hoodies"
              ? "/images/category-hoodies-cutout-320.webp 320w, /images/category-hoodies-cutout-420.webp 420w, /images/category-hoodies-cutout.webp 720w"
              : category.id === "pants"
                ? "/images/category-pants-cutout-320.webp?v=2 320w, /images/category-pants-cutout-420.webp?v=2 420w, /images/category-pants-cutout.webp?v=2 720w"
                : category.id === "addons"
                  ? "/images/category-addons-cutout-480.webp 480w, /images/category-addons-cutout.webp 720w"
                  : undefined;

        const imageAvifSrcSet =
          category.id === "addons"
            ? "/images/category-addons-cutout-480.avif 480w, /images/category-addons-cutout.avif 720w"
            : undefined;

        return (
          <EditorialShowcaseCard
            key={category.id}
            href={`/collections/${category.id}/`}
            title={category.name}
            image={category.image}
            imageSrcSet={imageSrcSet}
            imageAvifSrcSet={imageAvifSrcSet}
            imageAlt={category.imageAlt}
            promoLabel="Flat 50% Off"
            themeAwareBg
            sizes="(max-width: 639px) 180px, (max-width: 1023px) 46vw, 23vw"
            imageClassName={
              category.id === "tees"
                ? "origin-[52%_36%] scale-[1.18] object-[50%_32%] group-hover:scale-[1.23]"
                : category.id === "pants"
                  ? "origin-bottom scale-[0.86] object-bottom group-hover:scale-[0.90]"
                  : "object-center group-hover:scale-[1.045]"
            }
          />
        );
      })}
    </EditorialShowcaseGrid>
  );
}
