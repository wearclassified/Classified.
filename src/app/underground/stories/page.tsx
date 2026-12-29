import type { Metadata } from "next";
import { UndergroundStoriesPage } from "@/features/storefront/components/underground-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Street Stories",
  description: "Field notes and photography from the Dhaka streets behind Classified.",
};

export default function UndergroundStoriesRoute() {
  return (
    <StorefrontPageShell>
      <UndergroundStoriesPage />
    </StorefrontPageShell>
  );
}
