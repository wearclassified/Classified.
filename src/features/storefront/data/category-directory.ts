export type DirectorySubcategory = {
  id: string;
  name: string;
  href: string;
  image: string;
  imageAlt: string;
  imageClassName?: string;
  description: string;
};

export type DirectoryCategory = {
  id: string;
  name: string;
  image: string;
  imageAlt: string;
  imageClassName?: string;
  description: string;
  subcategories: DirectorySubcategory[];
};

export const directoryCategories: DirectoryCategory[] = [
  {
    id: "upperwear",
    name: "UPPERWEAR",
    image: "/images/category-tees-lossless.webp",
    imageAlt: "Classified oversized black graphic tee editorial portrait",
    imageClassName: "origin-[50%_20%] object-[50%_20%] group-hover:scale-[1.045]",
    description: "Oversized t-shirts, shirts, and tank tops.",
    subcategories: [
      {
        id: "t-shirts",
        name: "T-Shirts",
        href: "/shop/?category=upperwear&subcategory=t-shirts",
        image: "/images/subcategory-heavyweight.webp",
        imageAlt: "Classified heavyweight graphic t-shirt",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "280 GSM oversized, boxy, and acid-wash cotton tees.",
      },
      {
        id: "shirts",
        name: "Shirts",
        href: "/shop/?category=upperwear&subcategory=shirts",
        image: "/images/subcategory-acid-wash.webp",
        imageAlt: "Classified relaxed streetwear shirt styling",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Relaxed-cut button-downs and tonal everyday overshirts.",
      },
      {
        id: "tank-tops",
        name: "Tank Tops",
        href: "/shop/?category=upperwear&subcategory=tank-tops",
        image: "/images/subcategory-boxy-crop.webp",
        imageAlt: "Classified sleeveless tank silhouette",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Clean ribbed and boxy sleeveless layering staples.",
      },
    ],
  },
  {
    id: "warmwear",
    name: "WARMWEAR",
    image: "/images/subcategory-hoodie-oversized.webp",
    imageAlt: "Classified heavyweight French terry hoodie editorial portrait",
    imageClassName: "origin-top object-top group-hover:scale-[1.045]",
    description: "Heavyweight hoodies and sweatshirts.",
    subcategories: [
      {
        id: "hoodies",
        name: "Hoodies",
        href: "/shop/?category=warmwear&subcategory=hoodies",
        image: "/images/subcategory-hoodie-oversized.webp",
        imageAlt: "Classified oversized heavyweight hoodie",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "460 GSM double-hooded French terry pullovers.",
      },
      {
        id: "sweatshirts",
        name: "Sweatshirts",
        href: "/shop/?category=warmwear&subcategory=sweatshirts",
        image: "/images/subcategory-hoodie-boxy-fit.webp",
        imageAlt: "Classified boxy heavyweight sweatshirt",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Structured crewneck fleece built with dropped shoulders.",
      },
    ],
  },
  {
    id: "bottomwear",
    name: "BOTTOMWEAR",
    image: "/images/subcategory-pants-baggy.webp",
    imageAlt: "Classified wide-leg streetwear pants editorial portrait",
    imageClassName: "origin-center object-center group-hover:scale-[1.045]",
    description: "Cargo pants, jeans, sweatpants, and shorts.",
    subcategories: [
      {
        id: "cargo-pants",
        name: "Cargo Pants",
        href: "/shop/?category=bottomwear&subcategory=cargo-pants",
        image: "/images/category-cargo.webp",
        imageAlt: "Classified utility cargo pants with flap pockets",
        description: "Multi-pocket cotton twill cargos with adjustable hems.",
      },
      {
        id: "jeans",
        name: "Jeans",
        href: "/shop/?category=bottomwear&subcategory=jeans",
        image: "/images/subcategory-pants-acid-wash.webp",
        imageAlt: "Classified washed wide-leg denim jeans",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Heavy washed denim cut with relaxed wide-leg volume.",
      },
      {
        id: "sweatpants",
        name: "Sweatpants",
        href: "/shop/?category=bottomwear&subcategory=sweatpants",
        image: "/images/subcategory-pants-sweatpants.webp",
        imageAlt: "Classified heavyweight fleece sweatpants",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Dense loopback fleece sweatpants with open-hem drape.",
      },
      {
        id: "shorts",
        name: "Shorts",
        href: "/shop/?category=bottomwear&subcategory=shorts",
        image: "/images/product-utility-cargo-pant.webp",
        imageAlt: "Classified relaxed streetwear shorts styling",
        imageClassName: "origin-[50%_40%] object-[50%_40%] group-hover:scale-[1.045]",
        description: "Knee-length heavyweight jersey and utility cargo shorts.",
      },
    ],
  },
  {
    id: "outerwear",
    name: "OUTERWEAR",
    image: "/images/subcategory-hoodie-zip-up.webp",
    imageAlt: "Classified structured zip-up outerwear",
    imageClassName: "origin-top object-top group-hover:scale-[1.045]",
    description: "Jackets, vests, coats, and windbreakers.",
    subcategories: [
      {
        id: "jackets",
        name: "Jackets",
        href: "/shop/?category=outerwear&subcategory=jackets",
        image: "/images/subcategory-hoodie-zip-up.webp",
        imageAlt: "Classified matte black zip jacket",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Boxy work jackets and heavyweight two-way zip layers.",
      },
      {
        id: "vests",
        name: "Vests",
        href: "/shop/?category=outerwear&subcategory=vests",
        image: "/images/subcategory-hoodie-cropped.webp",
        imageAlt: "Classified cropped utility vest layer",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Minimal utility and puffer vests for tonal layering.",
      },
      {
        id: "coats",
        name: "Coats",
        href: "/shop/?category=outerwear&subcategory=coats",
        image: "/images/subcategory-hoodie-heavyweight.webp",
        imageAlt: "Classified heavyweight longline outer layer",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Structured overcoats tailored to sit over oversized hoodies.",
      },
      {
        id: "windbreakers",
        name: "Windbreakers",
        href: "/shop/?category=outerwear&subcategory=windbreakers",
        image: "/images/subcategory-hoodie-drop-shoulder.webp",
        imageAlt: "Classified shell windbreaker silhouette",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Lightweight weather-ready shells with matte hardware.",
      },
    ],
  },
  {
    id: "combos",
    name: "COMBOS",
    image: "/images/subcategory-hoodie-heavyweight.webp",
    imageAlt: "Classified coordinated streetwear outfit combo",
    imageClassName: "origin-top object-top group-hover:scale-[1.045]",
    description: "Co-ords, tracksuits, and matching sets.",
    subcategories: [
      {
        id: "co-ords",
        name: "Co-Ords",
        href: "/shop/?category=combos&subcategory=co-ords",
        image: "/images/editorial-look-2.webp",
        imageAlt: "Classified matching black co-ord set",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Tonal top-and-bottom pairings cut from matching fabrics.",
      },
      {
        id: "tracksuits",
        name: "Tracksuits",
        href: "/shop/?category=combos&subcategory=tracksuits",
        image: "/images/product-signature-hoodie.webp",
        imageAlt: "Classified matching fleece tracksuit",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Matching heavyweight fleece hoodies and wide sweatpants.",
      },
      {
        id: "matching-sets",
        name: "Matching Sets",
        href: "/shop/?category=combos&subcategory=matching-sets",
        image: "/images/product-core-oversized-tee.webp",
        imageAlt: "Classified complete streetwear matching set",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Complete coordinated fits built for effortless rotation.",
      },
    ],
  },
  {
    id: "add-ons",
    name: "ADD-ONS",
    image: "/images/category-addons-dark.webp",
    imageAlt: "Classified streetwear sunglasses, cap, chain, and carabiner hardware",
    imageClassName: "origin-center object-center group-hover:scale-[1.045]",
    description: "Headwear, eyewear, jewellery, bandanas, and keychains.",
    subcategories: [
      {
        id: "headwear",
        name: "Headwear",
        href: "/shop/?category=add-ons&subcategory=headwear",
        image: "/images/category-hoodies-lossless.webp",
        imageAlt: "Classified caps and headwear styling",
        imageClassName: "origin-[46%_22%] object-[46%_22%] group-hover:scale-[1.045]",
        description: "Structured dad hats, knit beanies, and balaclavas.",
      },
      {
        id: "eyewear",
        name: "Eyewear",
        href: "/shop/?category=add-ons&subcategory=eyewear",
        image: "/images/subcategory-acid-wash.webp",
        imageAlt: "Classified rectangular streetwear sunglasses",
        imageClassName: "origin-[50%_22%] scale-[1.9] object-[50%_18%] group-hover:scale-[1.96]",
        description: "Matte black frames and sleek architectural sunglasses.",
      },
      {
        id: "jewellery",
        name: "Jewellery",
        href: "/shop/?category=add-ons&subcategory=jewellery",
        image: "/images/subcategory-acid-wash.webp",
        imageAlt: "Classified silver chains and rings",
        imageClassName: "origin-[52%_36%] scale-[2.1] object-[50%_32%] group-hover:scale-[2.16]",
        description: "Brushed silver-finish chains, rings, and everyday hardware.",
      },
      {
        id: "bandanas",
        name: "Bandanas",
        href: "/shop/?category=add-ons&subcategory=bandanas",
        image: "/images/subcategory-nsfw-graphic.webp",
        imageAlt: "Classified graphic streetwear bandana",
        imageClassName: "origin-[52%_58%] scale-[1.45] object-[50%_58%] group-hover:scale-[1.5]",
        description: "Printed cotton bandanas and versatile headwraps.",
      },
      {
        id: "keychains",
        name: "Keychains",
        href: "/shop/?category=add-ons&subcategory=keychains",
        image: "/images/category-accessories.webp",
        imageAlt: "Classified acrylic keychain charm",
        description: "Laser-cut acrylic charms and brushed steel carabiner clips.",
      },
    ],
  },
  {
    id: "carrywear",
    name: "CARRYWEAR",
    image: "/images/category-carrywear-dark.webp",
    imageAlt: "Classified matte black nylon crossbody sling bag",
    imageClassName: "origin-center object-center group-hover:scale-[1.045]",
    description: "Crossbody bags built for hands-free city transit.",
    subcategories: [
      {
        id: "crossbody-bags",
        name: "Crossbody Bags",
        href: "/shop/?category=carrywear&subcategory=crossbody-bags",
        image: "/images/packaging-pouch.webp",
        imageAlt: "Classified matte black crossbody utility pouch",
        description: "Compact sling pouches for hands-free city transit.",
      },
    ],
  },
  {
    id: "footwear",
    name: "FOOTWEAR",
    image: "/images/category-footwear-dark.webp",
    imageAlt: "Classified matte black chunky streetwear sneakers",
    imageClassName: "origin-center object-center group-hover:scale-[1.045]",
    description: "Sneakers, boots, slides, and everyday sandals.",
    subcategories: [
      {
        id: "sneakers",
        name: "Sneakers",
        href: "/shop/?category=footwear&subcategory=sneakers",
        image: "/images/product-utility-cargo-pant.webp",
        imageAlt: "Classified streetwear sneakers",
        imageClassName: "origin-bottom scale-[1.45] object-bottom group-hover:scale-[1.5]",
        description: "Low-profile and chunky everyday runners for baggy pants.",
      },
      {
        id: "boots",
        name: "Boots",
        href: "/shop/?category=footwear&subcategory=boots",
        image: "/images/hero-model-light.webp",
        imageAlt: "Classified matte black chunky boots",
        imageClassName: "origin-bottom scale-[1.9] object-[42%_92%] group-hover:scale-[1.96]",
        description: "Heavy lug-sole boots built for structure and presence.",
      },
      {
        id: "slides",
        name: "Slides",
        href: "/shop/?category=footwear&subcategory=slides",
        image: "/images/editorial-look-2.webp",
        imageAlt: "Classified minimal monochrome slides styling",
        imageClassName: "origin-bottom scale-[1.9] object-[50%_92%] group-hover:scale-[1.96]",
        description: "Molded monochrome recovery slides for off-duty comfort.",
      },
      {
        id: "sandals",
        name: "Sandals",
        href: "/shop/?category=footwear&subcategory=sandals",
        image: "/images/category-pants-cutout.webp?v=2",
        imageAlt: "Classified utilitarian sandals styling",
        imageClassName: "origin-bottom scale-[1.55] object-bottom group-hover:scale-[1.62]",
        description: "Strapped utility sandals designed for warm-weather fits.",
      },
    ],
  },
];

export function getDirectoryCategory(id: string): DirectoryCategory | undefined {
  return directoryCategories.find((category) => category.id === id);
}
