import type { Metadata } from "next";
import { StreetsPage } from "@/features/storefront/components/streets-page";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Street",
  description: "Explore Classified. street motion reels, community clips, and culture.",
};

export default function StreetsRoute() {
  return (
    <StorefrontPageShell hideFooter>
      <StreetsPage />
    </StorefrontPageShell>
  );
}

