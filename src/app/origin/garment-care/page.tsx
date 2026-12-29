import type { Metadata } from "next";
import { GarmentCarePage } from "@/features/storefront/components/origin-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Garment Care",
  description: "Washing, drying, and preservation guidelines for heavyweight Classified. pieces.",
};

export default function GarmentCareRoute() {
  return (
    <StorefrontPageShell>
      <GarmentCarePage />
    </StorefrontPageShell>
  );
}
