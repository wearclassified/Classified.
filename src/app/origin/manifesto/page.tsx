import type { Metadata } from "next";
import { ManifestoPage } from "@/features/storefront/components/origin-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Manifesto",
  description: "The mindset and design principles behind Classified.",
};

export default function ManifestoRoute() {
  return (
    <StorefrontPageShell>
      <ManifestoPage />
    </StorefrontPageShell>
  );
}
