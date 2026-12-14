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
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/images/hero-model-dark.webp"
        fetchPriority="low"
      />
      <StorefrontHome />
    </>
  );
}
