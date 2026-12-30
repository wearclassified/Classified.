import type { Metadata } from "next";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";
import { InboxPage } from "@/features/storefront/components/inbox-page";

export const metadata: Metadata = {
  title: "Inbox",
  description: "Preview your local Classified. Inbox threads and quick client care links.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function InboxRoute() {
  return (
    <StorefrontPageShell hideFooter>
      <InboxPage />
    </StorefrontPageShell>
  );
}
