import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopAllPage } from "@/features/storefront/components/shop-all-page";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Classified. Store",
  description: "Explore the Classified. streetwear catalogue with live category, price, fabric weight, and availability filters.",
};

export default function ShopRoute() {
  return (
    <StorefrontPageShell>
      <Suspense fallback={<div className="min-h-dvh bg-[#F6F5F2] dark:bg-[#080808]" />}>
        <ShopAllPage />
      </Suspense>
    </StorefrontPageShell>
  );
}
