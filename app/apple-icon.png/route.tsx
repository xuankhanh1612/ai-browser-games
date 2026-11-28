import { ImageResponse } from "next/og";

// Implemented as a route (app/apple-icon.png/route.tsx) instead of the
// apple-icon file convention: under `output: export` the convention emits an
// extensionless file, which GitHub Pages serves as application/octet-stream
// instead of image/png. Rendered once at build time.
export const dynamic = "force-static";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";
export const alt = "AI Browser Games";

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0a0a0a",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 66,
          fontWeight: 700,
          letterSpacing: -3
        }}
      >
        ABG
      </div>
    ),
    { width: size.width, height: size.height }
  );
}
