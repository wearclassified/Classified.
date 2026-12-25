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
        href="/images/hero-model-light.webp"
        imageSrcSet="/images/hero-model-light-480.webp 480w, /images/hero-model-light.webp 768w"
        imageSizes="(max-width: 639px) 300px, (max-width: 1023px) 460px, 600px"
        fetchPriority="high"
      />
      <StorefrontHome />
    </>
  );
}
