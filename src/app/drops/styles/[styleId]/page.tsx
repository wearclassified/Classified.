import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StyleProfilePage } from "@/features/storefront/components/drops-pages";
import { StorefrontPageShell } from "@/features/storefront/components/storefront-page-shell";
import { getStyleById, styleProfiles } from "@/features/storefront/data/styles";

export const dynamicParams = false;

export function generateStaticParams() {
  return styleProfiles.map((style) => ({ styleId: style.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ styleId: string }>;
}): Promise<Metadata> {
  const { styleId } = await params;
  const style = getStyleById(styleId);
  if (!style) return { title: "Style Profile" };
  return {
    title: `${style.title.replace(/\.$/, "")} — ${style.code}`,
    description: style.logline,
  };
}

export default async function StyleProfileRoute({
  params,
}: {
  params: Promise<{ styleId: string }>;
}) {
  const { styleId } = await params;
  const style = getStyleById(styleId);
  if (!style) notFound();

  return (
    <StorefrontPageShell>
      <StyleProfilePage style={style} />
    </StorefrontPageShell>
  );
}
