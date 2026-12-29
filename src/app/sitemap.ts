import type { MetadataRoute } from "next";
import { storeCategories, storeProducts } from "@/features/storefront/data/catalog";
import { directoryCategories } from "@/features/storefront/data/category-directory";
import { styleProfiles } from "@/features/storefront/data/styles";

export const dynamic = "force-static";

const BASE_URL = "https://wearclassified.com";
const INFO_SLUGS = [
  "about",
  "contact",
  "faq",
  "size-guide",
  "shipping-returns",
  "privacy",
  "terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "/",
    "/shop/",
    "/categories/",
    "/streets/",
    "/membership/",
    "/drops/latest/",
    "/drops/upcoming/",
    "/drops/calendar/",
    "/drops/stories/",
    "/editions/seasonal/",
    "/editions/core/",
    "/editions/limited/",
    "/origin/manifesto/",
    "/origin/craftsmanship/",
    "/origin/garment-care/",
    "/track-order/",
    "/underground/culture/",
    "/underground/artists/",
    "/underground/stories/",
    "/underground/events/",
  ];

  const categoryRoutes = directoryCategories.map((c) => `/categories/${c.id}/`);
  const collectionRoutes = storeCategories.map((c) => `/collections/${c.id}/`);
  const styleRoutes = styleProfiles.map((s) => `/drops/styles/${s.id}/`);
  const productRoutes = storeProducts.map((p) => `/product/${p.id}/`);
  const infoRoutes = INFO_SLUGS.map((slug) => `/${slug}/`);

  const allRoutes = [
    ...staticRoutes,
    ...categoryRoutes,
    ...collectionRoutes,
    ...styleRoutes,
    ...productRoutes,
    ...infoRoutes,
  ];

  return allRoutes.map((route) => ({
    url: `${BASE_URL}${route}`,
    changeFrequency: route === "/" || route === "/shop/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route === "/shop/" ? 0.9 : route.startsWith("/product/") ? 0.8 : 0.7,
  }));
}
