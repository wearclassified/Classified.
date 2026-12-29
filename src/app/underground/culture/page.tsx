import type { Metadata } from "next";
import { UndergroundCulturePage } from "@/features/storefront/components/underground-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Hip-Hop Culture",
  description: "The sound, silhouette lineage, and Dhaka street culture behind Classified.",
};

export default function UndergroundCultureRoute() {
  return (
    <StorefrontPageShell>
      <UndergroundCulturePage />
    </StorefrontPageShell>
  );
}
