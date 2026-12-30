import type { Metadata } from "next";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";
import { ProfilePage } from "@/features/storefront/components/profile-page";

export const metadata: Metadata = {
  title: "Profile",
  description:
    "Manage your local Classified. profile preferences, saved pieces, style watchlist, and preview bag.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ProfileRoute() {
  return (
    <StorefrontPageShell>
      <ProfilePage />
    </StorefrontPageShell>
  );
}
