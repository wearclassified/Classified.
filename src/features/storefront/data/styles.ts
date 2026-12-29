import { storeProducts, type StoreProduct } from "./catalog";

export type StyleStatus = "live" | "upcoming";

export type StyleStoryChapter = {
  number: string;
  heading: string;
  body: string;
};

export type StyleProfile = {
  id: string;
  code: string;
  title: string;
  logline: string;
  status: StyleStatus;
  statusLabel: string;
  batchLabel: string;
  releaseWindow: string;
  releaseGroup: "Now Live" | "Upcoming";
  genres: string[];
  fabricWeight: string;
  silhouette: string;
  origin: string;
  poster: string;
  posterAlt: string;
  posterPosition?: string;
  backdrop: string;
  backdropAlt: string;
  backdropPosition?: string;
  synopsis: string;
  storyChapters: StyleStoryChapter[];
  storyImage: string;
  storyImageAlt: string;
  featuredProductIds: string[];
};

export const styleProfiles: StyleProfile[] = [
  {
    id: "concrete-uniform",
    code: "ST-01",
    title: "Concrete Uniform.",
    logline: "280 GSM cotton cut for heat, motion, and unhurried concrete.",
    status: "live",
    statusLabel: "Now Live",
    batchLabel: "Drop 01 · Batch 01",
    releaseWindow: "Live Now",
    releaseGroup: "Now Live",
    genres: ["Heavyweight", "Boxy", "Minimal"],
    fabricWeight: "280 GSM Cotton",
    silhouette: "Drop Shoulder / Boxy",
    origin: "Dhaka, Bangladesh",
    poster: "/images/product-core-oversized-tee.webp",
    posterAlt: "Classified Concrete Uniform oversized black tee poster",
    posterPosition: "object-top",
    backdrop: "/images/campaign-dhaka.webp",
    backdropAlt: "Classified Dhaka concrete street campaign backdrop",
    backdropPosition: "object-[center_32%]",
    synopsis:
      "The foundational everyday uniform built around ultra-dense compact combed cotton. Dropped shoulders, elongated sleeves, and a structured 1.25-inch ribbed collar let each tee hold its silhouette through heat and repeated washing.",
    storyChapters: [
      {
        number: "01",
        heading: "Why Dhaka concrete",
        body: "Shot beneath raw overpass columns instead of studio backdrops, Concrete Uniform was tested against daylight glare, humidity, and everyday movement across Dhaka.",
      },
      {
        number: "02",
        heading: "Built to hold collar shape",
        body: "Light jerseys twist and collapse after two washes. Using compact 280 GSM knit paired with reinforced neckline taping keeps the frame architectural without feeling stiff.",
      },
    ],
    storyImage: "/images/campaign-dhaka.webp",
    storyImageAlt: "Classified Drop 01 Dhaka overpass photography",
    featuredProductIds: [
      "core-oversized-tee",
      "acid-wash-oversized-tee",
      "washed-overshirt-charcoal",
      "ribbed-core-tank",
    ],
  },
  {
    id: "heavy-fleece",
    code: "ST-02",
    title: "Heavy Fleece.",
    logline: "460–500 GSM French terry engineered for sculptural volume.",
    status: "live",
    statusLabel: "Now Live",
    batchLabel: "Drop 01 · Batch 01",
    releaseWindow: "Live Now",
    releaseGroup: "Now Live",
    genres: ["Fleece", "Oversized", "Noir"],
    fabricWeight: "460–500 GSM Terry",
    silhouette: "Structured Double-Hood",
    origin: "Dhaka, Bangladesh",
    poster: "/images/subcategory-hoodie-heavyweight.webp",
    posterAlt: "Classified Heavy Fleece matte black hoodie portrait",
    posterPosition: "object-top",
    backdrop: "/images/pdp-material-fabric.webp",
    backdropAlt: "Macro weave detail of Classified heavyweight black cotton fleece",
    backdropPosition: "object-center",
    synopsis:
      "Heavyweight hoodies and crewnecks designed to sit off the body instead of clinging. Double-layered hoods stand upright on their own, anchored by thick ribbed hems and dense matte-black cotton fleece.",
    storyChapters: [
      {
        number: "01",
        heading: "Weight you notice immediately",
        body: "At 460 to 500 GSM, the knit creates clean shoulder fall and deep tonal shadows with zero synthetic shine — letting the cut carry the look before any graphic does.",
      },
      {
        number: "02",
        heading: "Quiet finishing work",
        body: "Reinforced interior seams, tonal woven tags, and tightly recovered cuff ribbing keep every pullover looking intentional season after season.",
      },
    ],
    storyImage: "/images/pdp-material-fabric.webp",
    storyImageAlt: "Close-up texture of 460 GSM Classified cotton fleece",
    featuredProductIds: [
      "signature-hoodie",
      "heavyweight-zip-hoodie",
      "obsidian-crew-sweatshirt",
      "boxy-fleece-crewneck",
    ],
  },
  {
    id: "noir-tailoring",
    code: "ST-03",
    title: "Noir Tailoring.",
    logline: "Sharp collars, wide pleated drape, and monochrome restraint.",
    status: "live",
    statusLabel: "Now Live",
    batchLabel: "Drop 01 · Batch 01",
    releaseWindow: "Live Now",
    releaseGroup: "Now Live",
    genres: ["Structured", "Outerwear", "Monochrome"],
    fabricWeight: "Wool & Heavy Twill",
    silhouette: "Longline / Wide Leg",
    origin: "Dhaka, Bangladesh",
    poster: "/images/subcategory-hoodie-drop-shoulder.webp",
    posterAlt: "Classified Noir Tailoring monochrome silhouette portrait",
    posterPosition: "object-top",
    backdrop: "/images/editorial-look-1.webp",
    backdropAlt: "Classified monochrome editorial tailoring lookbook",
    backdropPosition: "object-[center_25%]",
    synopsis:
      "Where street proportion meets quiet tailoring. Structured coats, camp-collar shirting, and pleated wide trousers layered in disciplined charcoal and matte black.",
    storyChapters: [
      {
        number: "01",
        heading: "Proportion over ornament",
        body: "Every seam line removes visual noise so the break of the trouser, width of the lapel, and balance of the sleeve define the outfit from across the room.",
      },
      {
        number: "02",
        heading: "Day-to-night modularity",
        body: "Each outer layer pairs directly over the 280 GSM tee block or heavyweight fleece without crowding the armhole or distorting the chest line.",
      },
    ],
    storyImage: "/images/pdp-craft-collar.webp",
    storyImageAlt: "Close-up of Classified woven collar seam and construction",
    featuredProductIds: [
      "camp-collar-noir-shirt",
      "structured-wool-overcoat",
      "noir-trench-coat",
      "obsidian-pleated-jean",
    ],
  },
  {
    id: "monsoon-shell",
    code: "ST-04",
    title: "Monsoon Shell.",
    logline: "Matte weather layers and unified dark kits built for wet streets.",
    status: "live",
    statusLabel: "Now Live",
    batchLabel: "Drop 01 · Batch 01",
    releaseWindow: "Live Now",
    releaseGroup: "Now Live",
    genres: ["Technical", "All-Weather", "Sets"],
    fabricWeight: "Seam-Sealed Nylon",
    silhouette: "Relaxed Layering Kit",
    origin: "Dhaka, Bangladesh",
    poster: "/images/product-signature-hoodie.webp",
    posterAlt: "Classified Monsoon Shell street portrait",
    posterPosition: "object-top",
    backdrop: "/images/hero-campaign.webp",
    backdropAlt: "Classified concrete wall campaign backdrop",
    backdropPosition: "object-[70%_25%]",
    synopsis:
      "Designed around sudden shifts from bright humidity to heavy rain. Packable shells, zip jackets, and tonal tracksuits that move cleanly as one cohesive uniform.",
    storyChapters: [
      {
        number: "01",
        heading: "Engineered for wet commutes",
        body: "Matte shell textures avoid loud athletic sheen while offering quick-layering protection over fleece and jersey foundations.",
      },
      {
        number: "02",
        heading: "One-piece discipline",
        body: "Coordinated jacket and pant proportions eliminate guesswork, locking into clean monochrome silhouettes from collar to cuff.",
      },
    ],
    storyImage: "/images/hero-campaign.webp",
    storyImageAlt: "Classified dark street layering campaign frame",
    featuredProductIds: [
      "seam-sealed-windbreaker",
      "monsoon-packable-shell",
      "boxy-utility-zip-jacket",
      "noir-zip-tracksuit",
    ],
  },
  {
    id: "utility-cargo",
    code: "ST-05",
    title: "Utility Cargo.",
    logline: "Wide-leg pocket architecture anchored by washed heavyweight cloth.",
    status: "upcoming",
    statusLabel: "Coming Soon",
    batchLabel: "Wave 02 · Preview",
    releaseWindow: "Date TBD",
    releaseGroup: "Upcoming",
    genres: ["Utility", "Wide-Leg", "Cargo"],
    fabricWeight: "Heavy Twill & Denim",
    silhouette: "Wide Stack / Multi-Pocket",
    origin: "Dhaka, Bangladesh",
    poster: "/images/product-utility-cargo-pant.webp",
    posterAlt: "Classified Utility Cargo wide-leg pant preview poster",
    posterPosition: "object-center",
    backdrop: "/images/product-utility-cargo-pant.webp",
    backdropAlt: "Classified Utility Cargo pant fabric and silhouette preview",
    backdropPosition: "object-center",
    synopsis:
      "Structured cargo legs and wide acid-wash denim engineered to stack cleanly over chunky footwear. The flagship Utility Cargo Pant remains queued pending final batch inspection.",
    storyChapters: [
      {
        number: "01",
        heading: "Pocket volume with restraint",
        body: "Bellows pockets sit flat when empty and expand cleanly when carried — keeping the leg column sharp instead of ballooning outward.",
      },
      {
        number: "02",
        heading: "Queued for Wave 02",
        body: "Preview styling is locked while production tolerances on hem drawcords and twill wash consistency pass final review.",
      },
    ],
    storyImage: "/images/product-utility-cargo-pant.webp",
    storyImageAlt: "Classified Utility Cargo Pant street view",
    featuredProductIds: [
      "utility-cargo-pant",
      "tactical-paratrooper-cargo",
      "acid-wash-wide-denim",
      "utility-cargo-short",
    ],
  },
  {
    id: "hardware-addons",
    code: "ST-06",
    title: "Hardware & Add-Ons.",
    logline: "Finishing objects — knitwear, steel, eyewear, and matte carry.",
    status: "upcoming",
    statusLabel: "Coming Soon",
    batchLabel: "Wave 02 · Preview",
    releaseWindow: "Date TBD",
    releaseGroup: "Upcoming",
    genres: ["Accessories", "Hardware", "Objects"],
    fabricWeight: "Steel / Knit / Nylon",
    silhouette: "One Size Objects",
    origin: "Dhaka, Bangladesh",
    poster: "/images/product-classified-beanie.webp",
    posterAlt: "Classified Hardware and Add-Ons acrylic tag preview poster",
    posterPosition: "object-center",
    backdrop: "/images/pdp-packaging-box.webp",
    backdropAlt: "Classified matte black packaging box",
    backdropPosition: "object-center",
    synopsis:
      "Small-batch finishing pieces meant to complete a full silhouette: rectangular obsidian frames, steel chains, matte nylon slings, and the queued Classified. acrylic & knit preview drop.",
    storyChapters: [
      {
        number: "01",
        heading: "Details that finish the frame",
        body: "Accessories stay deliberately quiet in shape and finish — brushed metal, matte black hardware, and rigid presentation packaging.",
      },
      {
        number: "02",
        heading: "Shipped in rigid armor",
        body: "Every hardware release arrives tucked inside protective matte pouches and Classified. outer transport cartons.",
      },
    ],
    storyImage: "/images/pdp-packaging-box.webp",
    storyImageAlt: "Classified custom rigid black packaging box",
    featuredProductIds: [
      "classified-beanie",
      "rect-obsidian-frames",
      "cuban-link-steel-chain",
      "matte-nylon-sling-bag",
    ],
  },
];

export function getStyleById(id: string): StyleProfile | undefined {
  return styleProfiles.find((style) => style.id === id);
}

export function getStyleProducts(style: StyleProfile): StoreProduct[] {
  return style.featuredProductIds
    .map((id) => storeProducts.find((product) => product.id === id))
    .filter((product): product is StoreProduct => Boolean(product));
}
