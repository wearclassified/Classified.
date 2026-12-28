import type { Metadata } from "next";
import { CategoriesPage } from "@/features/storefront/components/categories-page";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse Classified. categories, drops, editions, and editorial sections.",
};

export default function CategoriesRoute() {
  return (
    <StorefrontPageShell hideFooter>
      <CategoriesPage />
    </StorefrontPageShell>
  );
}
