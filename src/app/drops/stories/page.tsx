import type { Metadata } from "next";
import { ReleaseStoriesPage } from "@/features/storefront/components/drops-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Release Stories",
  description: "Editorial notes on fabrics, construction, campaigns, and packaging at Classified.",
};

export default function ReleaseStoriesRoute() {
  return (
    <StorefrontPageShell>
      <ReleaseStoriesPage />
    </StorefrontPageShell>
  );
}
