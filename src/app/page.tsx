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
        href="/images/hero-bg-desktop.webp?v=5"
        media="(min-width: 640px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/images/hero-subject-desktop.webp?v=5"
        media="(min-width: 640px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/images/hero-bg.webp"
        media="(max-width: 639px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/images/hero-subject.webp"
        media="(max-width: 639px)"
        fetchPriority="high"
      />
      <StorefrontHome />
    </>
  );
}
