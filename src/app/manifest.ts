import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Classified.",
    short_name: "Classified.",
    description:
      "Elevated streetwear essentials, heavyweight silhouettes, and independent design. Not for everyone.",
    start_url: "/",
    display: "standalone",
    background_color: "#080808",
    theme_color: "#03bf93",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
