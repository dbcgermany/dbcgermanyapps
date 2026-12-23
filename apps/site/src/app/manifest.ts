import type { MetadataRoute } from "next";
import { BRAND_HEX } from "@dbc/ui";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DBC Germany",
    short_name: "DBC Germany",
    description:
      "DBC Germany is a business incubator and accelerator for the African diaspora, with courses, masterclasses and events.",
    start_url: "/",
    display: "standalone",
    background_color: BRAND_HEX.paper,
    theme_color: BRAND_HEX.red,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
