import type { Metadata } from "next";
import { CraftsmanshipPage } from "@/features/storefront/components/origin-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Craftsmanship",
  description: "Fabric density, collar construction, twin-needle hems, and woven finishing at Classified.",
};

export default function CraftsmanshipRoute() {
  return (
    <StorefrontPageShell>
      <CraftsmanshipPage />
    </StorefrontPageShell>
  );
}
