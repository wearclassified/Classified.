import type { Metadata } from "next";
import { CoreEssentialsPage } from "@/features/storefront/components/editions-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Core Essentials",
  description: "All-season daily streetwear essentials — heavyweight tees, relaxed bottoms, and add-ons.",
};

export default function CoreEssentialsRoute() {
  return (
    <StorefrontPageShell>
      <CoreEssentialsPage />
    </StorefrontPageShell>
  );
}
