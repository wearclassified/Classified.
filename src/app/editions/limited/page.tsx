import type { Metadata } from "next";
import { LimitedEditionsPage } from "@/features/storefront/components/editions-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Limited Editions",
  description: "Small-batch washes, structured outerwear, footwear, and limited runs at Classified.",
};

export default function LimitedEditionsRoute() {
  return (
    <StorefrontPageShell>
      <LimitedEditionsPage />
    </StorefrontPageShell>
  );
}
