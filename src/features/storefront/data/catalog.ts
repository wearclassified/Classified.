export type StoreCategoryId = "tees" | "hoodies" | "pants" | "addons";

export type StoreSubcategory = {
  id: string;
  name: string;
  image: string;
  hoverImage?: string;
  imageAlt: string;
  imageClassName?: string;
  subcategories?: StoreSubcategory[];
};

export type StoreProduct = {
  id: string;
  name: string;
  category: StoreCategoryId;
  categoryLabel?: string;
  subcategories?: string[];
  directoryCategories?: string[];
  directorySubcategories?: string[];
  price?: number;
  originalPrice?: number;
  image: string;
  hoverImage?: string;
  imageAlt: string;
  label?: string;
  dropBadge?: string;
  comingSoon?: boolean;
  tagline?: string;
  description?: string;
  gsm?: number;
  composition?: string;
  fit?: string;
  modelStats?: string;
  specs?: string[];
  care?: string[];
};

export const storeCategories: {
  id: StoreCategoryId;
  name: string;
  image: string;
  hoverImage?: string;
  imageAlt: string;
  description: string;
  subcategories?: StoreSubcategory[];
}[] = [
  {
    id: "tees",
    name: "Oversized Tees",
    image: "/images/category-tees-cutout.webp",
    imageAlt: "Classified oversized black tiger graphic tee studio portrait",
    description: "Heavyweight 280 GSM combed cotton tees engineered with relaxed boxy proportions, drop shoulders, and durable thick collars.",
    subcategories: [
      {
        id: "acid-wash",
        name: "Acid Wash",
        image: "/images/subcategory-acid-wash.webp",
        imageAlt: "Classified faded charcoal acid wash oversized tee studio portrait",
        imageClassName: "origin-[50%_24%] scale-[1.06] object-top group-hover:scale-[1.11]",
      },
      {
        id: "boxy-crop",
        name: "Boxy Crop",
        image: "/images/subcategory-boxy-crop.webp",
        imageAlt: "Classified jet black boxy cropped heavyweight tee studio portrait",
        imageClassName: "origin-[50%_24%] scale-[1.06] object-top group-hover:scale-[1.11]",
      },
      {
        id: "heavyweight",
        name: "Heavyweight",
        image: "/images/subcategory-heavyweight.webp",
        imageAlt: "Classified 280 GSM heavyweight mustard gold ram graphic oversized tee studio portrait",
        imageClassName: "origin-[50%_18%] scale-[1.04] object-top group-hover:scale-[1.09]",
      },
      {
        id: "nsfw-graphic",
        name: "NSFW Graphic",
        image: "/images/subcategory-nsfw-graphic.webp",
        imageAlt: "Classified Romance crimson blindfolded statue graphic oversized cream tee studio portrait",
        imageClassName: "origin-[50%_24%] scale-[1.06] object-top group-hover:scale-[1.11]",
      },
    ],
  },
  {
    id: "hoodies",
    name: "Hoodies",
    image: "/images/category-hoodies-cutout.webp",
    imageAlt: "Classified black heavyweight back print hoodie editorial portrait",
    description: "Substantial 460 GSM French terry fleece hoodies with double-layered structured hoods and sculptural drape.",
    subcategories: [
      {
        id: "oversized-hoodie",
        name: "Oversized Hoodie",
        image: "/images/subcategory-hoodie-oversized.webp",
        imageAlt: "Classified 460 GSM matte jet-black oversized hoodie studio portrait",
        imageClassName: "origin-[50%_18%] scale-[1.04] object-top group-hover:scale-[1.09]",
      },
      {
        id: "boxy-fit-hoodie",
        name: "Boxy Fit Hoodie",
        image: "/images/subcategory-hoodie-boxy-fit.webp",
        imageAlt: "Classified wide structured matte black boxy-fit hoodie studio portrait",
        imageClassName: "object-top group-hover:scale-[1.045]",
      },
      {
        id: "drop-shoulder-hoodie",
        name: "Drop Shoulder Hoodie",
        image: "/images/subcategory-hoodie-drop-shoulder.webp",
        imageAlt: "Classified matte obsidian-black drop shoulder hoodie studio lookbook",
        imageClassName: "origin-[50%_16%] scale-[1.12] object-top group-hover:scale-[1.17]",
      },
      {
        id: "heavyweight-hoodie",
        name: "Heavyweight Hoodie",
        image: "/images/subcategory-hoodie-heavyweight.webp",
        imageAlt: "Classified 500 GSM heavyweight matte black double-hooded pullover studio portrait",
        imageClassName: "origin-[50%_18%] scale-[1.06] object-top group-hover:scale-[1.11]",
      },
      {
        id: "zip-up-hoodie",
        name: "Zip-Up Hoodie",
        image: "/images/subcategory-hoodie-zip-up.webp",
        imageAlt: "Classified matte jet-black two-way zip-up hoodie studio portrait",
        imageClassName: "object-top group-hover:scale-[1.045]",
      },
      {
        id: "acid-wash-hoodie",
        name: "Acid Wash Hoodie",
        image: "/images/subcategory-hoodie-acid-wash.webp",
        imageAlt: "Classified enzyme-washed charcoal mineral acid wash hoodie studio portrait",
        imageClassName: "object-top group-hover:scale-[1.045]",
      },
      {
        id: "cropped-hoodie",
        name: "Cropped Hoodie",
        image: "/images/subcategory-hoodie-cropped.webp",
        imageAlt: "Classified structured matte black cropped heavyweight hoodie studio portrait",
        imageClassName: "origin-[50%_18%] scale-[1.04] object-top group-hover:scale-[1.09]",
      },
      {
        id: "fleece-hoodie",
        name: "Fleece Hoodie",
        image: "/images/subcategory-hoodie-fleece.webp",
        imageAlt: "Classified brushed French terry matte obsidian fleece hoodie studio portrait",
        imageClassName: "object-top group-hover:scale-[1.045]",
      },
    ],
  },
  {
    id: "pants",
    name: "Pants",
    image: "/images/category-pants-cutout.webp?v=2",
    imageAlt: "Classified matte black wide-leg streetwear pants studio portrait",
    description: "Wide-leg utility pants, heavyweight fleece sweatpants, and acid-washed baggy silhouettes engineered for effortless drape.",
    subcategories: [
      {
        id: "sweatpants",
        name: "Sweatpants",
        image: "/images/subcategory-pants-sweatpants.webp",
        imageAlt: "Classified matte black heavyweight fleece sweatpants studio portrait",
        imageClassName: "object-top group-hover:scale-[1.045]",
      },
      {
        id: "acid-wash",
        name: "Acid Wash",
        image: "/images/subcategory-pants-acid-wash.webp",
        imageAlt: "Classified washed charcoal mineral acid wash wide-leg pants studio portrait",
        imageClassName: "object-top group-hover:scale-[1.045]",
      },
      {
        id: "baggy",
        name: "Baggy",
        image: "/images/subcategory-pants-baggy.webp",
        imageAlt: "Classified matte black pleated ultra-baggy streetwear trousers studio portrait",
        imageClassName: "object-top group-hover:scale-[1.045]",
      },
    ],
  },
  {
    id: "addons",
    name: "Add-Ons",
    image: "/images/category-addons-cutout.webp",
    imageAlt: "Classified custom acrylic streetwear add-ons and headwraps",
    description: "Headwear, bags, eyewear, hardware, and everyday carry add-ons engineered to finish every silhouette.",
    subcategories: [
      {
        id: "accessories",
        name: "Accessories",
        image: "/images/category-accessories.webp",
        imageAlt: "Classified streetwear hardware chains, rings, bags, eyewear, and watches",
        subcategories: [
          {
            id: "silver-chains-necklaces",
            name: "Silver Chains & Necklaces",
            image: "/images/subcategory-acid-wash.webp",
            imageAlt: "Classified sterling-finish silver Cuban chain necklace detail",
            imageClassName: "origin-[52%_36%] scale-[2.2] object-[50%_32%] group-hover:scale-[2.28]",
          },
          {
            id: "rings",
            name: "Rings",
            image: "/images/subcategory-acid-wash.webp",
            imageAlt: "Classified brutalist silver and black streetwear rings detail",
            imageClassName: "origin-[32%_86%] scale-[2.3] object-[30%_88%] group-hover:scale-[2.38]",
          },
          {
            id: "crossbody-sling-bags",
            name: "Crossbody & Sling Bags",
            image: "/images/packaging-pouch.webp",
            imageAlt: "Classified matte black utility crossbody and sling bag aesthetic",
            imageClassName: "object-center group-hover:scale-[1.045]",
          },
          {
            id: "chest-rigs-tactical-bags",
            name: "Chest Rigs & Tactical Bags",
            image: "/images/category-cargo.webp",
            imageAlt: "Classified modular black tactical chest rig and utility pockets detail",
            imageClassName: "origin-[58%_58%] scale-[1.35] object-[56%_56%] group-hover:scale-[1.4]",
          },
          {
            id: "sunglasses-eyewear",
            name: "Sunglasses & Eyewear",
            image: "/images/subcategory-acid-wash.webp",
            imageAlt: "Classified matte black rectangular streetwear sunglasses closeup",
            imageClassName: "origin-[50%_22%] scale-[2.0] object-[50%_18%] group-hover:scale-[2.08]",
          },
          {
            id: "watches",
            name: "Watches",
            image: "/images/subcategory-heavyweight.webp",
            imageAlt: "Classified matte black chronograph wristwatch detail",
            imageClassName: "origin-[74%_68%] scale-[2.8] object-[74%_68%] group-hover:scale-[2.9]",
          },
        ],
      },
      {
        id: "headwraps",
        name: "Headwraps",
        image: "/images/subcategory-nsfw-graphic.webp",
        imageAlt: "Classified headwear, dad hats, beanies, balaclavas, and bandanas",
        imageClassName: "origin-[50%_18%] scale-[1.15] object-top group-hover:scale-[1.2]",
        subcategories: [
          {
            id: "dad-hats",
            name: "Dad Hats",
            image: "/images/category-hoodies-lossless.webp",
            imageAlt: "Classified structured cotton dad hat editorial portrait",
            imageClassName: "origin-[46%_22%] scale-[1.85] object-[46%_24%] group-hover:scale-[1.92]",
          },
          {
            id: "beanies",
            name: "Beanies",
            image: "/images/product-classified-beanie.webp",
            imageAlt: "Classified knitwear and hardware charm beanie collection",
            imageClassName: "object-center group-hover:scale-[1.045]",
          },
          {
            id: "balaclavas",
            name: "Balaclavas",
            image: "/images/manifesto-statue.webp",
            imageAlt: "Classified brutalist masked balaclava lookbook aesthetic",
            imageClassName: "object-[86%_22%] group-hover:scale-[1.045]",
          },
          {
            id: "bandanas",
            name: "Bandanas",
            image: "/images/subcategory-nsfw-graphic.webp",
            imageAlt: "Classified crimson graphic streetwear bandana aesthetic",
            imageClassName: "origin-[52%_58%] scale-[1.45] object-[50%_58%] group-hover:scale-[1.52]",
          },
        ],
      },
    ],
  },
];

export const storeProducts: StoreProduct[] = [
  {
    id: "core-oversized-tee",
    name: "Core Oversized Tee",
    category: "tees",
    categoryLabel: "Oversized T-Shirt",
    subcategories: ["heavyweight"],
    directoryCategories: ["upperwear"],
    directorySubcategories: ["t-shirts"],
    price: 2490,
    originalPrice: 4980,
    image: "/images/product-core-oversized-tee.webp",
    hoverImage: "/images/category-tees.webp",
    imageAlt: "Classified Core Oversized Tee in heavyweight black cotton featuring Greek statue back print",
    label: "New",
    dropBadge: "Trending",
    tagline: "Heavyweight 280 GSM Boxy Graphic Tee",
    description:
      "Cut from ultra-dense 280 GSM compact combed cotton. Designed with dropped shoulders, elongated sleeves, and a structured 1.25\" ribbed collar that retains its shape over years of wear. Features the archival classical Greek statue artwork screen-printed across the back with subtle discharge ink for a soft, breathable hand feel.",
    gsm: 280,
    composition: "100% Combed Compact Cotton",
    fit: "Signature Oversized Boxy Silhouette",
    modelStats: "Female model is 5'8\" (172 cm) wearing Size M. Male model is 6'1\" (185 cm) wearing Size L.",
    specs: [
      "280 GSM ultra-heavyweight combed cotton jersey",
      "Pre-shrunk fabric to prevent post-wash shrinkage",
      "1.25\" thick ribbed collar with reinforced double-needle cover-stitching",
      "High-density discharge screen print on back",
      "Classified. signature 10×30mm damask woven badge at left side seam",
      "Proudly milled and crafted in Dhaka, Bangladesh",
    ],
    care: [
      "Machine wash cold (max 30°C) with like colors",
      "Wash inside out to protect graphic print",
      "Do not bleach or tumble dry high",
      "Iron on low heat; avoid direct contact with print",
      "Line dry in shade recommended",
    ],
  },
  {
    id: "signature-hoodie",
    name: "Signature Hoodie",
    category: "hoodies",
    categoryLabel: "Oversized Hoodie",
    subcategories: ["oversized-hoodie", "drop-shoulder-hoodie", "heavyweight-hoodie", "fleece-hoodie"],
    directoryCategories: ["warmwear"],
    directorySubcategories: ["hoodies"],
    price: 4490,
    originalPrice: 8980,
    image: "/images/product-signature-hoodie.webp",
    hoverImage: "/images/category-hoodies.webp",
    imageAlt: "Classified Signature Hoodie in heavy black fleece with classical Greek sculpture graphic",
    label: "New",
    dropBadge: "New Arrival",
    tagline: "460 GSM Heavy French Terry Fleece",
    description:
      "Engineered for maximum drape and structural silhouette. Crafted from custom-knit 460 GSM combed French terry cotton with a dry, substantial hand feel. Features a double-layered crossover hood without drawstrings, dropped shoulders, relaxed kangaroo pouch, and classical Greek bust artwork with laurel sleeve embellishments.",
    gsm: 460,
    composition: "100% Combed Cotton French Terry Fleece",
    fit: "Oversized Streetwear Silhouette",
    modelStats: "Model is 6'1\" (185 cm), 74 kg wearing Size L.",
    specs: [
      "460 GSM dense loopback French terry cotton",
      "Double-layered structured hood with seamless clean finish",
      "Ribbed side panels for unrestricted natural movement",
      "High-density silk-screened classical statue artwork on front chest",
      "Laurel leaf graphic along right forearm",
      "Classified. damask woven label in neck and side hem",
      "Crafted in Dhaka, Bangladesh",
    ],
    care: [
      "Machine wash gentle cycle cold (max 30°C)",
      "Dry flat or line dry to maintain garment structure",
      "Do not tumble dry",
      "Iron on reverse at low temperature",
    ],
  },
  {
    id: "utility-cargo-pant",
    name: "Utility Cargo Pant",
    category: "pants",
    categoryLabel: "Baggy Pant",
    subcategories: ["baggy"],
    directoryCategories: ["bottomwear"],
    directorySubcategories: ["cargo-pants"],
    image: "/images/product-utility-cargo-pant.webp",
    hoverImage: "/images/category-cargo.webp",
    imageAlt: "Classified Utility Cargo Pant in relaxed heavyweight cotton with 3D flap pockets",
    dropBadge: "Coming Soon",
    comingSoon: true,
    tagline: "Tactical Relaxed Cotton Twill",
    description:
      "A contemporary reinterpretation of military ergonomics. Constructed from durable 320 GSM cotton twill with articulated knee pleats for a sculpted wide-leg silhouette. Equipped with 6 tactical snap-closure pockets, an elasticated waistband with internal drawcord, and adjustable bungee toggles at the hems.",
    gsm: 320,
    composition: "100% Heavyweight Cotton Twill",
    fit: "Wide-Leg Relaxed Cut with Ankle Bungee Cinch",
    modelStats: "Models wear Size M (Waist 30-32\") and Size L (Waist 33-35\").",
    specs: [
      "320 GSM rugged cotton twill construction",
      "6 functional pockets including dual 3D accordion side cargo pockets",
      "Matte black branded snap hardware",
      "Elasticated waistband with durable braided drawcord",
      "Adjustable bungee cord toggles at ankle hem for customizable taper",
      "Reinforced seat and crotch gusset for durability",
    ],
    care: [
      "Machine wash cold with similar colors",
      "Tumble dry low or hang dry",
      "Warm iron if needed",
    ],
  },
  {
    id: "classified-beanie",
    name: "Classified Beanie",
    category: "addons",
    categoryLabel: "Streetwear Add-On",
    subcategories: ["headwraps", "beanies"],
    directoryCategories: ["add-ons"],
    directorySubcategories: ["headwear", "keychains"],
    image: "/images/product-classified-beanie.webp",
    hoverImage: "/images/category-accessories.webp",
    imageAlt: "Classified Streetwear Tag & Acrylic Accessory Charm",
    dropBadge: "Coming Soon",
    comingSoon: true,
    tagline: "Laser-Engraved Streetwear Tag & Charm",
    description:
      "An iconic brand token designed to attach to backpacks, belt loops, jackets, or keys. Precision laser-cut from 5mm optical-grade clear acrylic, UV-printed with the classical statue motif and red slash graphic, finished with a heavy-duty brushed chrome carabiner clasp.",
    composition: "5mm Optical-Grade Acrylic & Solid Steel Hardware",
    fit: "One Size · 50mm × 90mm",
    specs: [
      "5mm thick crystal-clear scratch-resistant acrylic",
      "Scratch-resistant UV cured printing with high optical clarity",
      "Spring-loaded industrial carabiner clip with 360° swivel",
      "Precision chamfered edges with polished profile",
      "Laser-engraved individual edition serial number",
    ],
    care: [
      "Wipe clean with microfiber cloth",
      "Avoid abrasive chemical solvents",
    ],
  },
  {
    id: "acid-wash-oversized-tee",
    name: "Acid Wash Oversized Tee",
    category: "tees",
    categoryLabel: "Acid Wash T-Shirt",
    subcategories: ["acid-wash", "heavyweight"],
    directoryCategories: ["upperwear"],
    directorySubcategories: ["t-shirts"],
    price: 2690,
    originalPrice: 5380,
    image: "/images/subcategory-acid-wash.webp",
    hoverImage: "/images/subcategory-heavyweight.webp",
    imageAlt: "Classified Acid Wash Oversized Tee in vintage charcoal wash",
    label: "Limited",
    dropBadge: "Limited",
    tagline: "280 GSM Vintage Enzyme Acid Wash Tee",
    description:
      "Individually enzyme-washed for a lived-in charcoal patina where no two pieces are identical. Built on our signature 280 GSM compact combed cotton block with dropped shoulders, structured ribbed collar, and clean tonal finish.",
    gsm: 280,
    composition: "100% Combed Compact Cotton",
    fit: "Signature Oversized Boxy Silhouette",
    modelStats: "Model is 6'0\" (183 cm) wearing Size L.",
    specs: [
      "280 GSM heavy combed cotton jersey",
      "Custom charcoal mineral acid-wash treatment",
      "1.25\" thick ribbed collar with double-needle stitching",
      "Pre-shrunk and enzyme softened",
      "Classified. woven hem label",
    ],
    care: [
      "Machine wash cold separately (max 30°C)",
      "Do not bleach or tumble dry",
      "Line dry in shade",
    ],
  },
  {
    id: "heavyweight-zip-hoodie",
    name: "Heavyweight Zip-Up Hoodie",
    category: "hoodies",
    categoryLabel: "Zip-Up Hoodie",
    subcategories: ["zip-up-hoodie", "heavyweight-hoodie", "fleece-hoodie"],
    directoryCategories: ["warmwear", "outerwear"],
    directorySubcategories: ["hoodies", "jackets"],
    price: 4890,
    originalPrice: 9780,
    image: "/images/subcategory-hoodie-zip-up.webp",
    hoverImage: "/images/subcategory-hoodie-oversized.webp",
    imageAlt: "Classified Heavyweight Zip-Up Hoodie in matte jet-black fleece",
    label: "New",
    dropBadge: "New Drop",
    tagline: "480 GSM Two-Way Metal Zip Fleece",
    description:
      "Cut in a boxy cropped-length streetwear proportion from dense 480 GSM French terry fleece. Finished with a custom matte gunmetal two-way zipper, double-layered structured hood, and reinforced welt pockets.",
    gsm: 480,
    composition: "100% Combed Cotton French Terry",
    fit: "Structured Boxy Streetwear Fit",
    modelStats: "Model is 6'1\" (185 cm) wearing Size L.",
    specs: [
      "480 GSM heavyweight loopback French terry",
      "Custom two-way matte gunmetal zipper",
      "Double-layered structured hood without drawstrings",
      "Heavy 2×2 ribbed cuffs and waistband",
      "Crafted in Dhaka, Bangladesh",
    ],
    care: [
      "Zip closed and wash cold gentle cycle",
      "Dry flat to preserve silhouette",
      "Do not tumble dry or iron zipper",
    ],
  },
];

export function filterStoreProducts(query: string): StoreProduct[] {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return storeProducts;
  const compactQuery = normalized.replace(/[^a-z0-9]/g, "");

  return storeProducts.filter((product) => {
    const categoryName = storeCategories.find((c) => c.id === product.category)?.name;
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

export function getDiscountPercent(price?: number, originalPrice?: number): number | null {
  if (!price || !originalPrice || originalPrice <= price) return null;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function formatBDT(amount: number) {
  return `৳${new Intl.NumberFormat("en-BD").format(amount)}`;
}
