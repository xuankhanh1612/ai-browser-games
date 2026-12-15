/** The canonical production origin. Preview and production deployments both
 * resolve metadata against this domain unless NEXT_PUBLIC_SITE_URL overrides it.
 * Never fall back to VERCEL_URL: per-deploy preview URLs sit behind Vercel's
 * deployment protection, so crawlers (Slack, Twitter) get a 401 for the OG
 * image and the link preview silently drops it. */
const PRODUCTION_SITE_URL = "https://www.aibrowsergames.io";

/** Absolute site origin, used for metadata, OG images, robots, and sitemap. */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === "production" ? PRODUCTION_SITE_URL : "http://localhost:3000");

import { spellCount } from "@/lib/format";
import { getAllRuns, getModelSummaries } from "@/lib/games";

export const siteName = "AI Browser Games";

/** Counts come from the committed benchmark data, so the copy stays truthful
 * as models and games are added (see docs/G9K-REVIEW.md and the generator
 * scripts). */
export function getSiteDescription() {
  const models = getModelSummaries().length;
  const games = new Set(getAllRuns().map((run) => run.gameSlug)).size;
  return `${spellCount(models, true)} AI models built the same ${spellCount(
    games
  )} browser games. Browse them, play them, and see what each one cost.`;
}

/** Share/OG image served by app/opengraph-image.png/route.tsx. Resolved
 * against metadataBase (siteUrl), so the URL stays correct under the GitHub
 * Pages base path. Every segment that sets `openGraph` must include it —
 * a child's openGraph replaces the layout's instead of merging. */
export const shareImage = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "AI Browser Games - model-generated browser game benchmark"
};
