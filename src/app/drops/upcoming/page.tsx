import type { Metadata } from "next";
import { UpcomingDropsPage } from "@/features/storefront/components/drops-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Upcoming Drops",
  description: "Preview upcoming Classified. silhouettes queued for future batch releases.",
};

export default function UpcomingDropsRoute() {
  return (
    <StorefrontPageShell>
      <UpcomingDropsPage />
    </StorefrontPageShell>
  );
}
