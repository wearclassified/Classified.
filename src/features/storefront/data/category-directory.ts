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
        image: "/images/sub-shirts-dark.webp",
        imageAlt: "Classified relaxed matte charcoal button-down shirt over black tee",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Relaxed-cut button-downs and tonal everyday overshirts.",
      },
      {
        id: "tank-tops",
        name: "Tank Tops",
        href: "/shop/?category=upperwear&subcategory=tank-tops",
        image: "/images/sub-tank-tops-dark.webp",
        imageAlt: "Classified ribbed matte black sleeveless tank top",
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
        image: "/images/sub-sweatshirts-dark.webp",
        imageAlt: "Classified heavyweight matte black crewneck sweatshirt",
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
        image: "/images/sub-shorts-dark.webp",
        imageAlt: "Classified matte black baggy utility cargo shorts",
        imageClassName: "origin-center object-center group-hover:scale-[1.045]",
        description: "Knee-length heavyweight jersey and utility cargo shorts.",
      },
    ],
  },
  {
    id: "outerwear",
    name: "OUTERWEAR",
    image: "/images/category-outerwear-dark.webp",
    imageAlt: "Classified structured matte black boxy utility zip jacket",
    imageClassName: "origin-top object-top group-hover:scale-[1.045]",
    description: "Jackets, vests, coats, and windbreakers.",
    subcategories: [
      {
        id: "jackets",
        name: "Jackets",
        href: "/shop/?category=outerwear&subcategory=jackets",
        image: "/images/category-outerwear-dark.webp",
        imageAlt: "Classified structured matte black zip jacket",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Boxy work jackets and heavyweight two-way zip layers.",
      },
      {
        id: "vests",
        name: "Vests",
        href: "/shop/?category=outerwear&subcategory=vests",
        image: "/images/sub-vests-dark.webp",
        imageAlt: "Classified matte black quilted utility puffer vest",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Minimal utility and puffer vests for tonal layering.",
      },
      {
        id: "coats",
        name: "Coats",
        href: "/shop/?category=outerwear&subcategory=coats",
        image: "/images/sub-coats-dark.webp",
        imageAlt: "Classified structured matte black longline wool overcoat",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Structured overcoats tailored to sit over oversized hoodies.",
      },
      {
        id: "windbreakers",
        name: "Windbreakers",
        href: "/shop/?category=outerwear&subcategory=windbreakers",
        image: "/images/sub-windbreakers-dark.webp",
        imageAlt: "Classified matte black hooded nylon shell windbreaker",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Lightweight weather-ready shells with matte hardware.",
      },
    ],
  },
  {
    id: "combos",
    name: "COMBOS",
    image: "/images/category-combos-dark.webp",
    imageAlt: "Classified coordinated matte black camp-collar co-ord outfit",
    imageClassName: "origin-top object-top group-hover:scale-[1.045]",
    description: "Co-ords, tracksuits, and matching sets.",
    subcategories: [
      {
        id: "co-ords",
        name: "Co-Ords",
        href: "/shop/?category=combos&subcategory=co-ords",
        image: "/images/category-combos-dark.webp",
        imageAlt: "Classified matching matte black camp-collar co-ord set",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Tonal top-and-bottom pairings cut from matching fabrics.",
      },
      {
        id: "tracksuits",
        name: "Tracksuits",
        href: "/shop/?category=combos&subcategory=tracksuits",
        image: "/images/sub-tracksuits-dark.webp",
        imageAlt: "Classified matte black zip track jacket and wide track pants",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Matching heavyweight fleece hoodies and wide sweatpants.",
      },
      {
        id: "matching-sets",
        name: "Matching Sets",
        href: "/shop/?category=combos&subcategory=matching-sets",
        image: "/images/sub-matching-sets-dark.webp",
        imageAlt: "Classified washed charcoal pullover hoodie and sweatpants matching set",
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
        image: "/images/sub-headwear-dark.webp",
        imageAlt: "Classified structured matte black dad cap",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Structured dad hats, knit beanies, and balaclavas.",
      },
      {
        id: "eyewear",
        name: "Eyewear",
        href: "/shop/?category=add-ons&subcategory=eyewear",
        image: "/images/sub-eyewear-dark.webp",
        imageAlt: "Classified sleek matte black rectangular sunglasses",
        imageClassName: "origin-top object-top group-hover:scale-[1.045]",
        description: "Matte black frames and sleek architectural sunglasses.",
      },
      {
        id: "jewellery",
        name: "Jewellery",
        href: "/shop/?category=add-ons&subcategory=jewellery",
        image: "/images/sub-jewellery-dark.webp",
        imageAlt: "Classified dark-silver Cuban link chain, signet rings, and bracelet",
        imageClassName: "origin-center object-center group-hover:scale-[1.045]",
        description: "Brushed silver-finish chains, rings, and everyday hardware.",
      },
      {
        id: "bandanas",
        name: "Bandanas",
        href: "/shop/?category=add-ons&subcategory=bandanas",
        image: "/images/sub-bandanas-dark.webp",
        imageAlt: "Classified folded matte charcoal tonal paisley cotton bandana",
        imageClassName: "origin-center object-center group-hover:scale-[1.045]",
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
        image: "/images/category-carrywear-dark.webp",
        imageAlt: "Classified matte black nylon crossbody sling bag",
        imageClassName: "origin-center object-center group-hover:scale-[1.045]",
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
        image: "/images/category-footwear-dark.webp",
        imageAlt: "Classified matte black chunky streetwear sneakers",
        imageClassName: "origin-center object-center group-hover:scale-[1.045]",
        description: "Low-profile and chunky everyday runners for baggy pants.",
      },
      {
        id: "boots",
        name: "Boots",
        href: "/shop/?category=footwear&subcategory=boots",
        image: "/images/sub-boots-dark.webp",
        imageAlt: "Classified matte black chunky lug-sole leather lace-up boots",
        imageClassName: "origin-center object-center group-hover:scale-[1.045]",
        description: "Heavy lug-sole boots built for structure and presence.",
      },
      {
        id: "slides",
        name: "Slides",
        href: "/shop/?category=footwear&subcategory=slides",
        image: "/images/sub-slides-dark.webp",
        imageAlt: "Classified matte charcoal molded recovery slides",
        imageClassName: "origin-center object-center group-hover:scale-[1.045]",
        description: "Molded monochrome recovery slides for off-duty comfort.",
      },
      {
        id: "sandals",
        name: "Sandals",
        href: "/shop/?category=footwear&subcategory=sandals",
        image: "/images/sub-sandals-dark.webp",
        imageAlt: "Classified matte black strapped utility sandals",
        imageClassName: "origin-center object-center group-hover:scale-[1.045]",
        description: "Strapped utility sandals designed for warm-weather fits.",
      },
    ],
  },
];

export function getDirectoryCategory(id: string): DirectoryCategory | undefined {
  return directoryCategories.find((category) => category.id === id);
}
