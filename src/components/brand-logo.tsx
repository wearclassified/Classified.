import localFont from "next/font/local";
import { BrandMark } from "@/components/brand-mark";

const binggoWood = localFont({
  src: "../../public/fonts/binggo-wood.woff2",
  display: "swap",
});

type BrandLogoProps = {
  className?: string;
  showMark?: boolean;
};

export function BrandLogo({ className, showMark = true }: BrandLogoProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 leading-none ${binggoWood.className} ${className ?? ""}`}
    >
      {showMark && <BrandMark className="h-[1.05em] w-auto shrink-0 translate-y-[0.02em]" />}
      <span className="inline-block translate-y-[0.09em] leading-none text-inherit">Classified.</span>
    </span>
  );
}
