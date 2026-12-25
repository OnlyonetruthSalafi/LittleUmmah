import type { MetadataRoute } from "next";
import { th } from "@/i18n/dict/th";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: th.seo.homeTitle,
    short_name: "Little Ummah",
    description: th.seo.description,
    lang: "th",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    // src/app/globals.css: --color-sky-deep and --color-sky-pale.
    theme_color: "#4fa8e8",
    background_color: "#eaf6ff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
