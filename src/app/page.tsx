import type { Metadata } from "next";
import { StorefrontHome } from "@/features/storefront/components/storefront-home";

export const metadata: Metadata = {
  title: "Classified. — Not for everyone",
  description:
    "Discover the Classified. streetwear preview collection: elevated essentials, intentional design, and independent style.",
};

export default function HomePage() {
  return (
    <>
      <link
        rel="preload"
        as="image"
        type="image/avif"
        imageSrcSet="/images/hero-model-light-340.avif 340w, /images/hero-model-light-520.avif 520w, /images/hero-model-light.avif 768w"
        imageSizes="(max-width: 639px) 296px, (max-width: 1023px) 460px, 600px"
        fetchPriority="high"
      />
      <StorefrontHome />
    </>
  );
}
