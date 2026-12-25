import type { StoreCategoryId, StoreProduct } from "./catalog";

export type { StoreCategoryId, StoreProduct };

export type HomeCategoryCard = {
  id: StoreCategoryId;
  name: string;
  image: string;
  imageAlt: string;
};

/**
 * Lightweight category summary used on the homepage so nested subcategory trees
 * and editorial descriptions stay out of the landing JS bundle.
 */
export const homeCategories: HomeCategoryCard[] = [
  {
    id: "tees",
    name: "Oversized Tees",
    image: "/images/category-tees-cutout.webp",
    imageAlt: "Classified oversized black tiger graphic tee studio portrait",
  },
  {
    id: "hoodies",
    name: "Hoodies",
    image: "/images/category-hoodies-cutout.webp",
    imageAlt: "Classified black heavyweight back print hoodie editorial portrait",
  },
  {
    id: "pants",
    name: "Pants",
    image: "/images/category-pants-cutout.webp?v=2",
    imageAlt: "Classified matte black wide-leg streetwear pants studio portrait",
  },
  {
    id: "addons",
    name: "Add-Ons",
    image: "/images/category-addons-cutout.webp",
    imageAlt: "Classified custom acrylic streetwear add-ons and headwraps",
  },
];

/**
 * Lightweight product summaries used on the homepage cards, header search, and
 * spotlight pricing. Full specs, descriptions, and care notes remain in catalog.ts.
 */
export const homeProducts: StoreProduct[] = [
  {
    id: "core-oversized-tee",
    name: "Core Oversized Tee",
    category: "tees",
    categoryLabel: "Oversized T-Shirt",
    subcategories: ["heavyweight"],
    price: 2490,
    originalPrice: 4980,
    image: "/images/product-core-oversized-tee.webp",
    hoverImage: "/images/category-tees.webp",
    imageAlt: "Classified Core Oversized Tee in heavyweight black cotton featuring Greek statue back print",
    label: "New",
    dropBadge: "Trending",
    tagline: "Heavyweight 280 GSM Boxy Graphic Tee",
  },
  {
    id: "signature-hoodie",
    name: "Signature Hoodie",
    category: "hoodies",
    categoryLabel: "Oversized Hoodie",
    subcategories: ["oversized-hoodie", "drop-shoulder-hoodie", "heavyweight-hoodie", "fleece-hoodie"],
    price: 4490,
    originalPrice: 8980,
    image: "/images/product-signature-hoodie.webp",
    hoverImage: "/images/category-hoodies.webp",
    imageAlt: "Classified Signature Hoodie in heavy black fleece with classical Greek sculpture graphic",
    label: "New",
    dropBadge: "New Arrival",
    tagline: "460 GSM Heavy French Terry Fleece",
  },
  {
    id: "utility-cargo-pant",
    name: "Utility Cargo Pant",
    category: "pants",
    categoryLabel: "Baggy Pant",
    subcategories: ["baggy"],
    image: "/images/product-utility-cargo-pant.webp",
    hoverImage: "/images/category-cargo.webp",
    imageAlt: "Classified Utility Cargo Pant in relaxed heavyweight cotton with 3D flap pockets",
    dropBadge: "Coming Soon",
    comingSoon: true,
    tagline: "Tactical Relaxed Cotton Twill",
  },
  {
    id: "classified-beanie",
    name: "Classified Beanie",
    category: "addons",
    categoryLabel: "Streetwear Add-On",
    subcategories: ["headwraps", "beanies"],
    image: "/images/product-classified-beanie.webp",
    hoverImage: "/images/category-accessories.webp",
    imageAlt: "Classified Streetwear Tag & Acrylic Accessory Charm",
    dropBadge: "Coming Soon",
    comingSoon: true,
    tagline: "Laser-Engraved Streetwear Tag & Charm",
  },
  {
    id: "acid-wash-oversized-tee",
    name: "Acid Wash Oversized Tee",
    category: "tees",
    categoryLabel: "Acid Wash T-Shirt",
    subcategories: ["acid-wash", "heavyweight"],
    price: 2690,
    originalPrice: 5380,
    image: "/images/subcategory-acid-wash.webp",
    hoverImage: "/images/subcategory-heavyweight.webp",
    imageAlt: "Classified Acid Wash Oversized Tee in vintage charcoal wash",
    label: "Limited",
    dropBadge: "Limited",
    tagline: "280 GSM Vintage Enzyme Acid Wash Tee",
  },
  {
    id: "heavyweight-zip-hoodie",
    name: "Heavyweight Zip-Up Hoodie",
    category: "hoodies",
    categoryLabel: "Zip-Up Hoodie",
    subcategories: ["zip-up-hoodie", "heavyweight-hoodie", "fleece-hoodie"],
    price: 4890,
    originalPrice: 9780,
    image: "/images/subcategory-hoodie-zip-up.webp",
    hoverImage: "/images/subcategory-hoodie-oversized.webp",
    imageAlt: "Classified Heavyweight Zip-Up Hoodie in matte jet-black fleece",
    label: "New",
    dropBadge: "New Drop",
    tagline: "480 GSM Two-Way Metal Zip Fleece",
  },
];

export function filterHomeProducts(query: string): StoreProduct[] {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return homeProducts;
  const compactQuery = normalized.replace(/[^a-z0-9]/g, "");

  return homeProducts.filter((product) => {
    const categoryName = homeCategories.find((c) => c.id === product.category)?.name;
    return [
      product.name,
      product.categoryLabel,
      product.category,
      categoryName,
      product.tagline,
      product.dropBadge,
      ...(product.subcategories ?? []),
    ]
      .filter(Boolean)
      .some((field) => {
        const lower = field!.toLocaleLowerCase();
        return lower.includes(normalized) || lower.replace(/[^a-z0-9]/g, "").includes(compactQuery);
      });
  });
}

export function getHomeDiscountPercent(price?: number, originalPrice?: number): number | null {
  if (!price || !originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}
