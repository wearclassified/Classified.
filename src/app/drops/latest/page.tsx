import type { Metadata } from "next";
import { LatestDropPage } from "@/features/storefront/components/drops-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Latest Drop",
  description: "Explore Drop 01 heavyweight streetwear pieces currently live at Classified.",
};

export default function LatestDropRoute() {
  return (
    <StorefrontPageShell>
      <LatestDropPage />
    </StorefrontPageShell>
  );
}
