import type { MetadataRoute } from "next";
import { getSiteDescription, siteName } from "@/lib/site";

// Generated once at build time for the static GitHub Pages export.
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteName,
    short_name: "ABG",
    description: getSiteDescription(),
    start_url: "./",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0a0a0a",
    icons: [
      { src: "./icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "./apple-icon.png", type: "image/png", sizes: "180x180" }
    ]
  };
}
