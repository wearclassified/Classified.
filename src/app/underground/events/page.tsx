import type { Metadata } from "next";
import { UndergroundEventsPage } from "@/features/storefront/components/underground-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Events & Cyphers",
  description: "Community pop-ups, listening sessions, and drop previews announced by Classified.",
};

export default function UndergroundEventsRoute() {
  return (
    <StorefrontPageShell>
      <UndergroundEventsPage />
    </StorefrontPageShell>
  );
}
