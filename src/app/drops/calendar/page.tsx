import type { Metadata } from "next";
import { DropCalendarPage } from "@/features/storefront/components/drops-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Drop Calendar",
  description: "Batch release schedule and active drop phases at Classified.",
};

export default function DropCalendarRoute() {
  return (
    <StorefrontPageShell>
      <DropCalendarPage />
    </StorefrontPageShell>
  );
}
