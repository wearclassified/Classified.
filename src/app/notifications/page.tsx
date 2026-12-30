import type { Metadata } from "next";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";
import { NotificationsPage } from "@/features/storefront/components/notifications-page";

export const metadata: Metadata = {
  title: "Notifications",
  description: "View local Classified. Launchpad drop updates and Street feed notifications.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotificationsRoute() {
  return (
    <StorefrontPageShell>
      <NotificationsPage />
    </StorefrontPageShell>
  );
}
