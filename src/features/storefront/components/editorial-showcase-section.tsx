import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";

const brandDisplayFont = localFont({
  src: "../../../../public/fonts/binggo-wood.woff2",
  display: "swap",
});

type EditorialLookCard = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  image: string;
  imageAlt: string;
  popOut?: boolean;
};

const editorialLookCards: EditorialLookCard[] = [
  {
    id: "editorial-signature-hoodie",
    title: "Signature Hoodie",
    subtitle: "460 GSM Fleece",
    href: "/product/signature-hoodie/",
    image: "/images/editorial-look-1.webp",
    imageAlt: "Classified Signature Hoodie black heavyweight fleece studio lookbook",
    popOut: true,
  },
  {
    id: "editorial-core-tee",
    title: "Core Boxy Tee",
    subtitle: "280 GSM Cotton",
    href: "/product/core-oversized-tee/",
    image: "/images/editorial-look-2.webp",
    imageAlt: "Classified Core Oversized Tee with black wide-leg trousers studio lookbook",
  },
  {
    id: "editorial-utility-cargo",
    title: "Utility Cargo",
    subtitle: "Drop 01 · Soon",
    href: "/product/utility-cargo-pant/",
    image: "/images/editorial-look-3.webp",
    imageAlt: "Classified heavyweight black hoodie and tactical utility cargo pant lookbook",
  },
];

/**
 * High-contrast editorial lookbook showcase featuring an oversized condensed
 * display wordmark interleaved between stacked studio lookbook cards.
 */
export function EditorialShowcaseSection() {
  return (
    <section
      id="editorial-lookbook"
      aria-labelledby="editorial-lookbook-heading"
      className="relative isolate overflow-x-clip bg-[#080808] py-10 sm:py-14 lg:py-20"
    >
      <h2 id="editorial-lookbook-heading" className="sr-only">
        Classified Editorial Lookbook
      </h2>

      <div className="store-container">
        <div className="relative pt-4 pb-2 md:pb-24 lg:pb-28 xl:pb-32">
          {/* Layer 2 (z-20): Oversized Brand Logo Font Wordmark + Editorial Marks */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-20 select-none"
          >
            {/* Top-left registration crosshair */}
            <span className="absolute -left-0.5 -top-3 font-mono text-base font-light leading-none text-white/90 sm:left-0 sm:-top-4 sm:text-xl lg:text-2xl">
              +
            </span>

            <div className="relative flex w-full justify-center md:justify-start">
              <div className="relative inline-block w-full">
                <p
                  className={`${brandDisplayFont.className} w-full text-center text-[clamp(2.8rem,15.4vw,4.3rem)] uppercase leading-[0.86] tracking-[-0.03em] text-white sm:text-[clamp(4rem,15.2vw,6.8rem)] md:text-left md:text-[clamp(4.9rem,15.3vw,13.6rem)]`}
                >
                  CLASSIFIED
                </p>

                {/* Upper-right crimson star seal cleanly tucked off the trailing right corner */}
                <svg
                  viewBox="0 0 24 24"
                  className="absolute right-[7%] -top-2.5 h-3.5 w-3.5 fill-[#ef4444] drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] sm:-top-3 sm:right-[7%] sm:h-4 sm:w-4 md:right-[8.5%] md:-top-3 md:h-5 md:w-5 lg:right-[9%] lg:-top-4 lg:h-7 lg:w-7"
                >
                  <path d="M12 1.5l2.6 5.9 6.4.6-4.8 4.2 1.4 6.3L12 15.2l-5.6 3.3 1.4-6.3L3 8l6.4-.6L12 1.5z" />
                </svg>
              </div>
            </div>
          </div>

          {/* 3-Card Lookbook Cluster: participates directly in section stacking context (Card 1 z-30, Cards 2-3 z-10) */}
          <div className="-mt-3 grid grid-cols-3 items-end gap-2 sm:-mt-5 sm:gap-3 md:pointer-events-auto md:absolute md:bottom-0 md:right-0 md:mt-0 md:w-[53%] md:gap-2.5 lg:w-[46.5%] lg:gap-3.5">
            {editorialLookCards.map((card) => (
              <Link
                key={card.id}
                href={card.href}
                className={`group relative flex flex-col focus-visible:outline-none ${
                  card.popOut ? "z-30" : "z-10"
                }`}
              >
                <div
                  className={`relative aspect-[3/3.65] w-full ${
                    card.popOut ? "overflow-visible" : "overflow-hidden"
                  } rounded-t-[9px] sm:rounded-t-[11px]`}
                >
                  {/* Unified neutral silver studio backdrop */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-t-[9px] bg-gradient-to-b from-[#b4b7bc] via-[#d2d4d8] to-[#e4e5e8] shadow-[0_14px_34px_rgba(0,0,0,0.55)] transition-colors duration-300 group-hover:from-[#bec1c6] sm:rounded-t-[11px]"
                  />

                  {/* Cutout studio lookbook portrait */}
                  <div
                    className={`pointer-events-none absolute inset-x-0 bottom-0 overflow-x-clip ${
                      card.popOut
                        ? "-top-[20%] sm:-top-[22%]"
                        : "top-[4%] rounded-t-[9px] sm:rounded-t-[11px]"
                    }`}
                  >
                    <Image
                      src={card.image}
                      alt={card.imageAlt}
                      fill
                      unoptimized
                      sizes="(max-width: 767px) 32vw, 18vw"
                      className={`object-contain object-bottom transition-transform duration-500 ease-out motion-reduce:transition-none ${
                        card.popOut
                          ? "scale-[1.06] group-hover:scale-[1.09]"
                          : "scale-[1.03] group-hover:scale-[1.06]"
                      }`}
                    />
                  </div>
                </div>

                {/* Clean White Lookbook Footer */}
                <div className="relative rounded-b-[9px] bg-white px-2 py-1.5 text-left shadow-[0_12px_28px_rgba(0,0,0,0.45)] sm:rounded-b-[11px] sm:px-2.5 sm:py-2 lg:px-3.5 lg:py-3">
                  <p className="truncate text-[9.5px] font-extrabold tracking-tight text-[#0a0a0a] sm:text-[10.5px] lg:text-[13px]">
                    {card.title}
                  </p>
                  <p className="mt-0.5 truncate text-[8px] font-medium text-[#6b7280] sm:text-[9px] lg:text-[11px]">
                    {card.subtitle}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
