import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategorySubcategoriesPage } from "@/features/storefront/components/categories-page";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";
import {
  directoryCategories,
  getDirectoryCategory,
} from "@/features/storefront/data/category-directory";

export const dynamicParams = false;

export function generateStaticParams() {
  return directoryCategories.map(({ id }) => ({ categoryId: id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoryId: string }>;
}): Promise<Metadata> {
  const { categoryId } = await params;
  const category = getDirectoryCategory(categoryId);
  return {
    title: category ? category.name : "Categories",
    description: category?.description,
  };
}

export default async function CategorySubcategoriesRoute({
  params,
}: {
  params: Promise<{ categoryId: string }>;
}) {
  const { categoryId } = await params;
  const category = getDirectoryCategory(categoryId);
  if (!category) notFound();

  return (
    <StorefrontPageShell hideFooter>
      <CategorySubcategoriesPage category={category} />
    </StorefrontPageShell>
  );
}
