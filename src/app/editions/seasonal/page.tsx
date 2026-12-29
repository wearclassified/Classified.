import type { Metadata } from "next";
import { SeasonalEditionsPage } from "@/features/storefront/components/editions-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Seasonal Editions",
  description: "Heavyweight 460–500 GSM fleece, structured coats, shells, and layered sets.",
};

export default function SeasonalEditionsRoute() {
  return (
    <StorefrontPageShell>
      <SeasonalEditionsPage />
    </StorefrontPageShell>
  );
}
