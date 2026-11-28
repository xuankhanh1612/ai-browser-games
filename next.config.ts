import type { NextConfig } from "next";

/** GitHub Pages hosts this project under /<repo> (e.g. /ai-browser-games).
 * The Pages workflow sets NEXT_PUBLIC_BASE_PATH at build time; leave it empty
 * for local dev or when deploying to a custom domain at the origin root. */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static export: GitHub Pages only serves files, it has no Node server.
  output: "export",
  // Directory-style URLs (out/snake/index.html) resolve reliably on Pages.
  trailingSlash: true,
  basePath,
  // GitHub Pages has no /_next/image endpoint. The custom loader serves public
  // files as-is (see image-loader.ts), prefixing them with the base path.
  images: {
    loader: "custom",
    loaderFile: "./image-loader.ts"
  },
  turbopack: {
    root: process.cwd()
  }
};

export default nextConfig;
