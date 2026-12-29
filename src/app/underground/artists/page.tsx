import type { Metadata } from "next";
import { UndergroundArtistsPage } from "@/features/storefront/components/underground-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Artist Spotlight",
  description: "Open roster for independent Dhaka musicians, filmmakers, and creatives collaborating with Classified.",
};

export default function UndergroundArtistsRoute() {
  return (
    <StorefrontPageShell>
      <UndergroundArtistsPage />
    </StorefrontPageShell>
  );
}
