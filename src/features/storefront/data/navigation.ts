export type MegaNavId = "shop" | "launchpad" | "editions" | "editorial" | "underground" | "origin";

export type MegaNavLink = {
  label: string;
  href: string;
  available?: boolean;
  previewImage?: string;
  previewAlt?: string;
  previewTitle?: string;
};

export type MegaNavColumn = {
  title: string;
  links: MegaNavLink[];
};

export type MegaNavItem = {
  id: MegaNavId;
  indexLabel: string;
  label: string;
  href: string;
  headline: string;
  subtitle: string;
  featuredTitle: string;
  featuredImage: string;
  featuredImageAlt: string;
  ctaLabel: string;
  ctaHref: string;
  columns: [MegaNavColumn, MegaNavColumn];
};

export const megaNavigation: MegaNavItem[] = [
  {
    id: "shop",
    indexLabel: "01 — 06",
    label: "Shop",
    href: "/shop/",
    headline: "The Wardrobe.",
    subtitle: "Everyday pieces. Individual expression.",
    featuredTitle: "Genesis.",
    featuredImage: "/images/category-tees-lossless.webp",
    featuredImageAlt: "Classified heavyweight oversized streetwear tee editorial portrait",
    ctaLabel: "Explore the collection",
    ctaHref: "/shop/",
    columns: [
      {
        title: "Shop by Category",
        links: [
          {
            label: "Shop All",
            href: "/shop/",
            previewImage: "/images/category-tees-lossless.webp",
            previewAlt: "Classified complete streetwear collection",
            previewTitle: "Genesis — All Pieces.",
          },
          {
            label: "Heavyweight Tees",
            href: "/collections/tees/",
            previewImage: "/images/subcategory-heavyweight.webp",
            previewAlt: "Classified 280 GSM heavyweight oversized tee",
            previewTitle: "280 GSM Heavyweight Tees.",
          },
          {
            label: "Hoodies",
            href: "/collections/hoodies/",
            previewImage: "/images/category-hoodies-lossless.webp",
            previewAlt: "Classified 460 GSM heavyweight streetwear hoodie",
            previewTitle: "460 GSM Fleece Hoodies.",
          },
          { label: "Sweatshirts", href: "/collections/hoodies/", available: false },
          {
            label: "Bottoms",
            href: "/collections/pants/",
            previewImage: "/images/subcategory-pants-baggy.webp",
            previewAlt: "Classified wide-leg utility cargo bottoms",
            previewTitle: "Wide-Leg Bottoms.",
          },
          {
            label: "Accessories",
            href: "/collections/addons/",
            previewImage: "/images/category-accessories.webp",
            previewAlt: "Classified acrylic tag and streetwear hardware",
            previewTitle: "Streetwear Add-Ons.",
          },
        ],
      },
      {
        title: "Discover",
        links: [
          {
            label: "New Arrivals",
            href: "/#latest-drops",
            previewImage: "/images/product-signature-hoodie.webp",
            previewAlt: "Classified Signature Hoodie new arrival",
            previewTitle: "New Arrivals — Drop 01.",
          },
          {
            label: "Best Sellers",
            href: "/product/core-oversized-tee/",
            previewImage: "/images/product-core-oversized-tee.webp",
            previewAlt: "Classified Core Oversized Tee best seller",
            previewTitle: "Core Oversized Tee.",
          },
          {
            label: "Shop by Fit",
            href: "/size-guide/",
            previewImage: "/images/subcategory-boxy-crop.webp",
            previewAlt: "Classified boxy oversized streetwear fit",
            previewTitle: "Engineered Boxy Fit.",
          },
          {
            label: "Shop by Fabric",
            href: "/collections/tees/",
            previewImage: "/images/subcategory-acid-wash.webp",
            previewAlt: "Classified enzyme-washed 280 GSM cotton fabric",
            previewTitle: "280–480 GSM Fabrics.",
          },
          {
            label: "Core Essentials",
            href: "/shop/",
            previewImage: "/images/subcategory-hoodie-oversized.webp",
            previewAlt: "Classified matte black core streetwear essentials",
            previewTitle: "Core Essentials.",
          },
        ],
      },
    ],
  },
  {
    id: "launchpad",
    indexLabel: "02 — 06",
    label: "Launchpad",
    href: "/shop/#new-arrivals",
    headline: "What's Next.",
    subtitle: "The next chapter starts here.",
    featuredTitle: "The Next Wave.",
    featuredImage: "/images/hero-campaign.webp",
    featuredImageAlt: "Classified upcoming streetwear campaign teaser",
    ctaLabel: "Explore the drops",
    ctaHref: "/#latest-drops",
    columns: [
      {
        title: "Current & Upcoming",
        links: [
          {
            label: "Latest Drop",
            href: "/#latest-drops",
            previewImage: "/images/product-core-oversized-tee.webp",
            previewAlt: "Classified Drop 01 Core Oversized Tee",
            previewTitle: "Drop 01 — Live Now.",
          },
          {
            label: "Upcoming Drops",
            href: "/product/utility-cargo-pant/",
            previewImage: "/images/product-utility-cargo-pant.webp",
            previewAlt: "Classified upcoming Utility Cargo Pant release",
            previewTitle: "Utility Cargo — Coming Soon.",
          },
          {
            label: "Drop Calendar",
            href: "/shop/",
            previewImage: "/images/product-classified-beanie.webp",
            previewAlt: "Classified scheduled drop accessories",
            previewTitle: "Release Schedule.",
          },
        ],
      },
      {
        title: "Release Archive",
        links: [
          {
            label: "Previous Drops",
            href: "/#classified-streetwear-gyro",
            previewImage: "/images/editorial-look-1.webp",
            previewAlt: "Classified archive lookbook release",
            previewTitle: "Archive Edition 01.",
          },
          {
            label: "Drop Archive",
            href: "/#classified-streetwear-gyro",
            previewImage: "/images/editorial-look-2.webp",
            previewAlt: "Classified archive boxy tee edition",
            previewTitle: "The Archive Vault.",
          },
          {
            label: "Release Stories",
            href: "/about/",
            previewImage: "/images/campaign-dhaka.webp",
            previewAlt: "Classified Dhaka release campaign story",
            previewTitle: "Behind Each Drop.",
          },
        ],
      },
    ],
  },
  {
    id: "editions",
    indexLabel: "03 — 06",
    label: "Editions",
    href: "/shop/",
    headline: "Beyond Seasons.",
    subtitle: "Defined by identity. Not by trends.",
    featuredTitle: "Seasonal Studies.",
    featuredImage: "/images/editorial-look-2.webp",
    featuredImageAlt: "Classified seasonal streetwear edition portrait",
    ctaLabel: "Discover editions",
    ctaHref: "/shop/",
    columns: [
      {
        title: "Seasonal Editions",
        links: [
          {
            label: "Summer Editions",
            href: "/collections/tees/",
            previewImage: "/images/subcategory-nsfw-graphic.webp",
            previewAlt: "Classified heavyweight summer graphic tee",
            previewTitle: "Summer — 280 GSM.",
          },
          {
            label: "Winter Editions",
            href: "/collections/hoodies/",
            previewImage: "/images/subcategory-hoodie-heavyweight.webp",
            previewAlt: "Classified heavyweight winter fleece hoodie",
            previewTitle: "Winter — 460+ GSM.",
          },
          {
            label: "All-Season Essentials",
            href: "/shop/",
            previewImage: "/images/subcategory-pants-sweatpants.webp",
            previewAlt: "Classified all-season heavyweight sweatpants",
            previewTitle: "All-Season Uniform.",
          },
        ],
      },
      {
        title: "Curated Editions",
        links: [
          {
            label: "Limited Editions",
            href: "/product/acid-wash-oversized-tee/",
            previewImage: "/images/subcategory-acid-wash.webp",
            previewAlt: "Classified limited acid wash oversized tee",
            previewTitle: "Acid Wash — Limited.",
          },
          {
            label: "Signature Series",
            href: "/product/signature-hoodie/",
            previewImage: "/images/subcategory-hoodie-zip-up.webp",
            previewAlt: "Classified signature zip-up hoodie",
            previewTitle: "Signature Series.",
          },
          { label: "Collaborations", href: "/shop/", available: false },
        ],
      },
    ],
  },
  {
    id: "editorial",
    indexLabel: "04 — 06",
    label: "Editorial",
    href: "/#classified-streetwear-gyro",
    headline: "Through Our Lens.",
    subtitle: "Streetwear beyond the garment.",
    featuredTitle: "In Motion.",
    featuredImage: "/images/campaign-dhaka.webp",
    featuredImageAlt: "Classified Dhaka street lookbook campaign",
    ctaLabel: "View editorial",
    ctaHref: "/#classified-streetwear-gyro",
    columns: [
      {
        title: "Visual Stories",
        links: [
          {
            label: "Lookbooks",
            href: "/#classified-streetwear-gyro",
            previewImage: "/images/editorial-look-1.webp",
            previewAlt: "Classified Archive Edition lookbook",
            previewTitle: "Archive Lookbook.",
          },
          {
            label: "Campaigns",
            href: "/#street-motion",
            previewImage: "/images/campaign-dhaka.webp",
            previewAlt: "Classified Dhaka street campaign",
            previewTitle: "Dhaka Campaign.",
          },
          {
            label: "Street Photography",
            href: "/#street-motion",
            previewImage: "/images/product-core-oversized-tee.webp",
            previewAlt: "Classified Dhaka overpass street photography",
            previewTitle: "Street Frames.",
          },
        ],
      },
      {
        title: "Behind the Frame",
        links: [
          {
            label: "Style Stories",
            href: "/#classified-streetwear-gyro",
            previewImage: "/images/editorial-look-2.webp",
            previewAlt: "Classified style story silhouette",
            previewTitle: "Silhouette Studies.",
          },
          {
            label: "Behind the Scenes",
            href: "/#street-motion",
            previewImage: "/images/packaging-tags.webp",
            previewAlt: "Classified studio production and tags",
            previewTitle: "Studio & Production.",
          },
          {
            label: "Shop the Look",
            href: "/#classified-streetwear-gyro",
            previewImage: "/images/editorial-look-3.webp",
            previewAlt: "Classified complete lookbook outfit",
            previewTitle: "Complete The Look.",
          },
        ],
      },
    ],
  },
  {
    id: "underground",
    indexLabel: "05 — 06",
    label: "Underground",
    href: "/membership/",
    headline: "From The Streets.",
    subtitle: "More than fashion. A culture.",
    featuredTitle: "The Movement.",
    featuredImage: "/images/editorial-look-3.webp",
    featuredImageAlt: "Classified underground street culture lookbook portrait",
    ctaLabel: "Explore the culture",
    ctaHref: "/#street-motion",
    columns: [
      {
        title: "The Culture",
        links: [
          {
            label: "Hip-Hop Culture",
            href: "/#street-motion",
            previewImage: "/images/category-hoodies-lossless.webp",
            previewAlt: "Classified underground hip-hop streetwear culture",
            previewTitle: "Rooted In Rhythm.",
          },
          {
            label: "Artist Spotlight",
            href: "/#street-motion",
            previewImage: "/images/product-signature-hoodie.webp",
            previewAlt: "Classified Dhaka underground artist portrait",
            previewTitle: "Dhaka Voices.",
          },
          {
            label: "Street Stories",
            href: "/#manifesto",
            previewImage: "/images/manifesto-statue.webp",
            previewAlt: "Classified brand manifesto visual",
            previewTitle: "More Than Clothing.",
          },
        ],
      },
      {
        title: "The Community",
        links: [
          {
            label: "Classified. Streets",
            href: "/#street-motion",
            previewImage: "/images/campaign-dhaka.webp",
            previewAlt: "Classified Streets community reels",
            previewTitle: "Street Motion.",
          },
          {
            label: "Events & Cyphers",
            href: "/membership/",
            previewImage: "/images/hero-campaign.webp",
            previewAlt: "Classified underground events and cyphers",
            previewTitle: "Members Only Access.",
          },
          {
            label: "Join the Movement",
            href: "/membership/",
            previewImage: "/images/packaging-pouch.webp",
            previewAlt: "Classified membership drop kit",
            previewTitle: "Join Classified.",
          },
        ],
      },
    ],
  },
  {
    id: "origin",
    indexLabel: "06 — 06",
    label: "Origin",
    href: "/about/",
    headline: "Where It All Began.",
    subtitle: "Built with purpose. Worn with identity.",
    featuredTitle: "Not For Everyone.",
    featuredImage: "/images/care-label.webp",
    featuredImageAlt: "Classified garment craftsmanship and woven label detail",
    ctaLabel: "Discover our story",
    ctaHref: "/about/",
    columns: [
      {
        title: "The Brand",
        links: [
          {
            label: "Our Story",
            href: "/about/",
            previewImage: "/images/manifesto-statue.webp",
            previewAlt: "Classified brand story and identity",
            previewTitle: "Built In Dhaka.",
          },
          {
            label: "Manifesto",
            href: "/#manifesto",
            previewImage: "/images/hero-campaign.webp",
            previewAlt: "Classified brand manifesto",
            previewTitle: "It's A Mindset.",
          },
          {
            label: "Design Philosophy",
            href: "/about/",
            previewImage: "/images/side-badge.webp",
            previewAlt: "Classified damask woven side badge detail",
            previewTitle: "Intentional Detail.",
          },
          {
            label: "Craftsmanship",
            href: "/about/",
            previewImage: "/images/care-label.webp",
            previewAlt: "Classified garment craftsmanship and label",
            previewTitle: "Crafted To Last.",
          },
        ],
      },
      {
        title: "Client Care",
        links: [
          {
            label: "Track Your Order",
            href: "/dashboard/",
            previewImage: "/images/packaging-box.webp",
            previewAlt: "Classified signature packaging box",
            previewTitle: "Dispatched With Care.",
          },
          {
            label: "Shipping & Delivery",
            href: "/shipping-returns/",
            previewImage: "/images/packaging-pouch.webp",
            previewAlt: "Classified protective matte pouch packaging",
            previewTitle: "Nationwide Delivery.",
          },
          {
            label: "Returns & Exchanges",
            href: "/shipping-returns/#return-policy",
            previewImage: "/images/packaging-tags.webp",
            previewAlt: "Classified garment hang tags and policy",
            previewTitle: "Drop Policy.",
          },
          {
            label: "Garment Care",
            href: "/faq/",
            previewImage: "/images/tissue-paper.webp",
            previewAlt: "Classified tissue wrap and garment care",
            previewTitle: "Preserve The Weight.",
          },
          {
            label: "Contact & Support",
            href: "/contact/",
            previewImage: "/images/side-badge.webp",
            previewAlt: "Classified client concierge support",
            previewTitle: "Direct Concierge.",
          },
        ],
      },
    ],
  },
];

export function getAvailableLinks(links: MegaNavLink[]): MegaNavLink[] {
  return links.filter((link) => link.available !== false);
}
