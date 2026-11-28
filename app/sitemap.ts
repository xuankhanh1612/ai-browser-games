import type { MetadataRoute } from "next";
import { gameDefinitions } from "@/lib/games";
import { siteUrl } from "@/lib/site";

// Generated once at build time for the static GitHub Pages export.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", ...gameDefinitions.map((game) => `/${game.slug}`)];

  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: "monthly",
    priority: route === "" ? 1 : 0.8
  }));
}
