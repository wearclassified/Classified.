export type MegaNavId = "shop" | "launchpad" | "editions" | "origin" | "underground";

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
    indexLabel: "01 — 05",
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
    indexLabel: "02 — 05",
    label: "Launchpad",
    href: "/drops/latest/",
    headline: "What's Next.",
    subtitle: "The next chapter starts here.",
    featuredTitle: "The Style Index.",
    featuredImage: "/images/subcategory-hoodie-heavyweight.webp",
    featuredImageAlt: "Classified upcoming streetwear campaign teaser",
    ctaLabel: "Explore styles",
    ctaHref: "/drops/latest/",
    columns: [
      {
        title: "Style Slate",
        links: [
          {
            label: "Latest Drop",
            href: "/drops/latest/",
            previewImage: "/images/product-core-oversized-tee.webp",
            previewAlt: "Classified ST-01 Concrete Uniform poster",
            previewTitle: "ST-01 · Concrete Uniform.",
          },
          {
            label: "Upcoming Drops",
            href: "/drops/upcoming/",
            previewImage: "/images/product-utility-cargo-pant.webp",
            previewAlt: "Classified ST-05 Utility Cargo poster",
            previewTitle: "ST-05 · Utility Cargo.",
          },
          {
            label: "Drop Calendar",
            href: "/drops/calendar/",
            previewImage: "/images/subcategory-hoodie-heavyweight.webp",
            previewAlt: "Classified release slate calendar preview",
            previewTitle: "Style Release Calendar.",
          },
        ],
      },
      {
        title: "Storylines",
        links: [
          {
            label: "Release Stories",
            href: "/drops/stories/",
            previewImage: "/images/campaign-dhaka.webp",
            previewAlt: "Classified Dhaka release campaign story",
            previewTitle: "Behind Each Style.",
          },
        ],
      },
    ],
  },
  {
    id: "editions",
    indexLabel: "03 — 05",
    label: "Editions",
    href: "/editions/seasonal/",
    headline: "Beyond Seasons.",
    subtitle: "Defined by identity. Not by trends.",
    featuredTitle: "Seasonal Studies.",
    featuredImage: "/images/subcategory-hoodie-drop-shoulder.webp",
    featuredImageAlt: "Classified seasonal streetwear edition portrait",
    ctaLabel: "Discover editions",
    ctaHref: "/editions/seasonal/",
    columns: [
      {
        title: "Seasonal Editions",
        links: [
          {
            label: "Seasonal Editions",
            href: "/editions/seasonal/",
            previewImage: "/images/subcategory-hoodie-zip-up.webp",
            previewAlt: "Classified heavyweight seasonal fleece and outerwear",
            previewTitle: "Seasonal Editions.",
          },
          {
            label: "Core Essentials",
            href: "/editions/core/",
            previewImage: "/images/subcategory-nsfw-graphic.webp",
            previewAlt: "Classified all-season core essentials",
            previewTitle: "Core Essentials.",
          },
        ],
      },
      {
        title: "Curated Editions",
        links: [
          {
            label: "Limited Editions",
            href: "/editions/limited/",
            previewImage: "/images/subcategory-acid-wash.webp",
            previewAlt: "Classified limited acid wash oversized tee",
            previewTitle: "Limited Editions.",
          },
        ],
      },
    ],
  },
  {
    id: "origin",
    indexLabel: "04 — 05",
    label: "Origin",
    href: "/about/",
    headline: "Where It All Began.",
    subtitle: "Built with purpose. Worn with identity.",
    featuredTitle: "Not For Everyone.",
    featuredImage: "/images/packaging-tags.webp",
    featuredImageAlt: "Classified heavyweight black collar with woven Classified. hang tags",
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
            href: "/origin/manifesto/",
            previewImage: "/images/hero-campaign.webp",
            previewAlt: "Classified brand manifesto",
            previewTitle: "It's A Mindset.",
          },
          {
            label: "Design Philosophy",
            href: "/origin/manifesto/",
            previewImage: "/images/side-badge.webp",
            previewAlt: "Classified damask woven side badge detail",
            previewTitle: "Intentional Detail.",
          },
          {
            label: "Craftsmanship",
            href: "/origin/craftsmanship/",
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
            href: "/track-order/",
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
            href: "/origin/garment-care/",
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
  {
    id: "underground",
    indexLabel: "05 — 05",
    label: "Underground",
    href: "/streets/",
    headline: "Underground.",
    subtitle: "From the Streets. For the Culture.",
    featuredTitle: "The Movement.",
    featuredImage: "/images/product-signature-hoodie.webp",
    featuredImageAlt: "Classified Dhaka street culture portrait",
    ctaLabel: "Enter the streets",
    ctaHref: "/streets/",
    columns: [
      {
        title: "The Feed",
        links: [
          {
            label: "The Feed",
            href: "/streets/",
            previewImage: "/images/campaign-dhaka.webp",
            previewAlt: "Classified Streets live feed and reels",
            previewTitle: "The Feed.",
          },
          {
            label: "Discover",
            href: "/underground/culture/",
            previewImage: "/images/category-hoodies-lossless.webp",
            previewAlt: "Classified underground hip-hop streetwear culture",
            previewTitle: "Discover.",
          },
        ],
      },
      {
        title: "The Community",
        links: [
          {
            label: "Events",
            href: "/underground/events/",
            previewImage: "/images/hero-campaign.webp",
            previewAlt: "Classified underground events and cyphers",
            previewTitle: "Events.",
          },
        ],
      },
    ],
  },
];

export function getAvailableLinks(links: MegaNavLink[]): MegaNavLink[] {
  return links.filter((link) => link.available !== false);
}
