import type { Metadata } from "next";
import { TrackOrderPage } from "@/features/storefront/components/origin-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Track Order",
  description: "Order lookup preview and dispatch guidance for Classified. shipments.",
};

export default function TrackOrderRoute() {
  return (
    <StorefrontPageShell>
      <TrackOrderPage />
    </StorefrontPageShell>
  );
}
