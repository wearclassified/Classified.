export type FeaturedPreview = {
  id: string;
  eyebrow?: string;
  title: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  href: string;
};

export const MENU_THUMBNAILS: Record<string, { src: string; alt: string }> = {
  upperwear: {
    src: "/images/menu/upperwear.webp",
    alt: "Matte black heavyweight oversized t-shirt",
  },
  warmwear: {
    src: "/images/menu/warmwear.webp",
    alt: "Matte black heavyweight crewneck sweatshirt",
  },
  bottomwear: {
    src: "/images/menu/bottomwear.webp",
    alt: "Matte black wide-leg utility cargo pants",
  },
  outerwear: {
    src: "/images/menu/outerwear.webp",
    alt: "Matte black boxy hooded winter jacket",
  },
  combos: {
    src: "/images/menu/combos.webp",
    alt: "Matte black full-zip hoodie set",
  },
  "add-ons": {
    src: "/images/menu/add-ons.webp",
    alt: "Matte black structured cotton dad cap",
  },
  carrywear: {
    src: "/images/menu/carrywear.webp",
    alt: "Matte black nylon crossbody sling bag",
  },
  footwear: {
    src: "/images/menu/footwear.webp",
    alt: "Matte black chunky streetwear runner sneaker",
  },
};

/**
 * Matching matte charcoal transparent cutouts for subcategories.
 * Rendered per category once every subcategory in that category has an entry
 * so rows stay visually balanced (no mixed icon/text columns).
 */
export const SUBMENU_THUMBNAILS: Record<string, { src: string; alt: string }> = {
  // UPPERWEAR (3/3)
  "t-shirts": {
    src: "/images/menu/upperwear.webp",
    alt: "Matte black oversized t-shirt",
  },
  shirts: {
    src: "/images/menu/shirts.webp",
    alt: "Matte charcoal button-down overshirt",
  },
  "tank-tops": {
    src: "/images/menu/tank-tops.webp",
    alt: "Matte charcoal ribbed tank top",
  },
  // WARMWEAR (2/2)
  hoodies: {
    src: "/images/menu/combos.webp",
    alt: "Matte black heavyweight zip hoodie",
  },
  sweatshirts: {
    src: "/images/menu/warmwear.webp",
    alt: "Matte black crewneck sweatshirt",
  },
  // BOTTOMWEAR (4/4)
  "cargo-pants": {
    src: "/images/menu/bottomwear.webp",
    alt: "Matte black wide-leg cargo pants",
  },
  jeans: {
    src: "/images/menu/jeans.webp",
    alt: "Matte charcoal wide-leg denim jeans",
  },
  sweatpants: {
    src: "/images/menu/sweatpants.webp",
    alt: "Matte charcoal open-hem fleece sweatpants",
  },
  shorts: {
    src: "/images/menu/shorts.webp",
    alt: "Matte charcoal baggy utility cargo shorts",
  },
  // OUTERWEAR (4/4)
  jackets: {
    src: "/images/menu/outerwear.webp",
    alt: "Matte black hooded puffer jacket",
  },
  vests: {
    src: "/images/menu/vests.webp",
    alt: "Matte charcoal quilted puffer vest",
  },
  coats: {
    src: "/images/menu/coats.webp",
    alt: "Matte charcoal longline wool overcoat",
  },
  windbreakers: {
    src: "/images/menu/windbreakers.webp",
    alt: "Matte charcoal hooded shell windbreaker",
  },
  // COMBOS (3/3)
  "co-ords": {
    src: "/images/menu/co-ords.webp",
    alt: "Matte charcoal short-sleeve shirt and wide shorts co-ord set",
  },
  tracksuits: {
    src: "/images/menu/tracksuits.webp",
    alt: "Matte charcoal zip track jacket and wide pants tracksuit",
  },
  "matching-sets": {
    src: "/images/menu/matching-sets.webp",
    alt: "Matte charcoal hoodie and wide sweatpants matching set",
  },
  // ADD-ONS (5/5)
  headwear: {
    src: "/images/menu/add-ons.webp",
    alt: "Matte black structured dad cap",
  },
  eyewear: {
    src: "/images/menu/eyewear.webp",
    alt: "Matte black rectangular streetwear sunglasses",
  },
  jewellery: {
    src: "/images/menu/jewellery.webp",
    alt: "Dark gunmetal Cuban link chain necklace",
  },
  bandanas: {
    src: "/images/menu/bandanas.webp",
    alt: "Matte charcoal tonal paisley bandana",
  },
  keychains: {
    src: "/images/menu/keychains.webp",
    alt: "Matte black webbing carabiner keychain",
  },
  // CARRYWEAR (1/1)
  "crossbody-bags": {
    src: "/images/menu/carrywear.webp",
    alt: "Matte black nylon crossbody sling bag",
  },
  // FOOTWEAR (4/4)
  sneakers: {
    src: "/images/menu/footwear.webp",
    alt: "Matte black chunky runner sneaker",
  },
  boots: {
    src: "/images/menu/boots.webp",
    alt: "Matte charcoal chunky lug-sole leather boot",
  },
  slides: {
    src: "/images/menu/slides.webp",
    alt: "Matte charcoal molded streetwear slide",
  },
  sandals: {
    src: "/images/menu/sandals.webp",
    alt: "Matte charcoal utilitarian strapped sandal",
  },
};

export const GENESIS_PREVIEW: FeaturedPreview = {
  id: "genesis",
  title: "Genesis.",
  image: "/images/category-tees-lossless.webp",
  imageAlt: "Classified Genesis campaign editorial portrait",
  imagePosition: "object-[50%_18%]",
  href: "/shop/",
};

export const FEATURED_BY_CATEGORY: Record<string, FeaturedPreview> = {
  upperwear: {
    id: "cat-upperwear",
    eyebrow: "Top in Upperwear",
    title: "Core Oversized Tee",
    image: "/images/product-core-oversized-tee.webp",
    imageAlt: "Classified Core Oversized Tee",
    imagePosition: "object-top",
    href: "/product/core-oversized-tee/",
  },
  warmwear: {
    id: "cat-warmwear",
    eyebrow: "Top in Warmwear",
    title: "Signature Hoodie",
    image: "/images/product-signature-hoodie.webp",
    imageAlt: "Classified Signature Hoodie",
    imagePosition: "object-top",
    href: "/product/signature-hoodie/",
  },
  bottomwear: {
    id: "cat-bottomwear",
    eyebrow: "Top in Bottomwear",
    title: "Utility Cargo Pant",
    image: "/images/product-utility-cargo-pant.webp",
    imageAlt: "Classified Utility Cargo Pant",
    imagePosition: "object-center",
    href: "/product/utility-cargo-pant/",
  },
  outerwear: {
    id: "cat-outerwear",
    eyebrow: "Top in Outerwear",
    title: "Heavyweight Zip-Up Hoodie",
    image: "/images/subcategory-hoodie-zip-up.webp",
    imageAlt: "Classified Heavyweight Zip-Up Hoodie",
    imagePosition: "object-top",
    href: "/product/heavyweight-zip-hoodie/",
  },
  combos: {
    id: "cat-combos",
    eyebrow: "Top in Combos",
    title: "Genesis Co-Ord Set",
    image: "/images/editorial-look-2.webp",
    imageAlt: "Classified coordinated streetwear outfit combo",
    imagePosition: "object-top",
    href: "/shop/?category=combos",
  },
  "add-ons": {
    id: "cat-add-ons",
    eyebrow: "Top in Add-Ons",
    title: "Classified Beanie",
    image: "/images/product-classified-beanie.webp",
    imageAlt: "Classified Beanie & acrylic charm",
    imagePosition: "object-center",
    href: "/product/classified-beanie/",
  },
  carrywear: {
    id: "cat-carrywear",
    eyebrow: "Top in Carrywear",
    title: "Everyday Carry Pouch",
    image: "/images/packaging-pouch.webp",
    imageAlt: "Classified everyday carry pouch",
    imagePosition: "object-center",
    href: "/shop/?category=carrywear",
  },
  footwear: {
    id: "cat-footwear",
    eyebrow: "Top in Footwear",
    title: "Footwear Edit",
    image: "/images/product-utility-cargo-pant.webp",
    imageAlt: "Classified streetwear footwear styling",
    imagePosition: "object-[50%_92%]",
    href: "/shop/?category=footwear",
  },
};

export const FEATURED_BY_SUBCATEGORY: Record<string, FeaturedPreview> = {
  "t-shirts": {
    id: "sub-t-shirts",
    eyebrow: "Best in T-Shirts",
    title: "Core Oversized Tee",
    image: "/images/product-core-oversized-tee.webp",
    imageAlt: "Classified Core Oversized Tee",
    imagePosition: "object-top",
    href: "/product/core-oversized-tee/",
  },
  shirts: {
    id: "sub-shirts",
    eyebrow: "Best in Shirts",
    title: "Acid Wash Oversized Tee",
    image: "/images/subcategory-acid-wash.webp",
    imageAlt: "Classified Acid Wash Oversized Tee",
    imagePosition: "object-top",
    href: "/product/acid-wash-oversized-tee/",
  },
  hoodies: {
    id: "sub-hoodies",
    eyebrow: "Best in Hoodies",
    title: "Signature Hoodie",
    image: "/images/product-signature-hoodie.webp",
    imageAlt: "Classified Signature Hoodie",
    imagePosition: "object-top",
    href: "/product/signature-hoodie/",
  },
  jackets: {
    id: "sub-jackets",
    eyebrow: "Best in Jackets",
    title: "Heavyweight Zip-Up Hoodie",
    image: "/images/subcategory-hoodie-zip-up.webp",
    imageAlt: "Classified Heavyweight Zip-Up Hoodie",
    imagePosition: "object-top",
    href: "/product/heavyweight-zip-hoodie/",
  },
  "cargo-pants": {
    id: "sub-cargo-pants",
    eyebrow: "Best in Cargo Pants",
    title: "Utility Cargo Pant",
    image: "/images/product-utility-cargo-pant.webp",
    imageAlt: "Classified Utility Cargo Pant",
    imagePosition: "object-center",
    href: "/product/utility-cargo-pant/",
  },
  headwear: {
    id: "sub-headwear",
    eyebrow: "Best in Headwear",
    title: "Classified Beanie",
    image: "/images/product-classified-beanie.webp",
    imageAlt: "Classified Beanie",
    imagePosition: "object-center",
    href: "/product/classified-beanie/",
  },
  keychains: {
    id: "sub-keychains",
    eyebrow: "Best in Keychains",
    title: "Classified Beanie",
    image: "/images/category-accessories.webp",
    imageAlt: "Classified acrylic keychain charm",
    imagePosition: "object-center",
    href: "/product/classified-beanie/",
  },
};
