import type { ImageLoaderProps } from "next/image";

/** Static export (GitHub Pages) has no /_next/image optimization endpoint, so
 * local public files are served as-is. Prefix them with the base path (set via
 * NEXT_PUBLIC_BASE_PATH at build time; empty during local dev) so they resolve
 * under the repository subpath. Remote URLs pass through untouched. */
export default function imageLoader({ src }: ImageLoaderProps): string {
  if (src.startsWith("/")) {
    return `${process.env.NEXT_PUBLIC_BASE_PATH || ""}${src}`;
  }
  return src;
}
