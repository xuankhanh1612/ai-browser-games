import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { getSiteDescription, shareImage, siteName, siteUrl } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans"
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  preload: false
});

// Set by the GitHub Pages workflow; empty during local dev.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const siteDescription = getSiteDescription();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteName,
    template: `%s · ${siteName}`
  },
  description: siteDescription,
  applicationName: siteName,
  alternates: { canonical: "/" },
  // The OG and touch icons live in route-form modules (app/<name>.png/route.tsx)
  // so the static export writes real .png files — GitHub Pages serves the file
  // convention's extensionless output as application/octet-stream, which social
  // scrapers reject. Route-form images are not auto-linked, so they are declared
  // here explicitly (no file convention left to dual-source).
  icons: {
    apple: {
      url: `${basePath}/apple-icon.png`,
      sizes: "180x180",
      type: "image/png"
    }
  },
  openGraph: {
    title: siteName,
    description: siteDescription,
    siteName,
    type: "website",
    url: "/",
    images: [shareImage]
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: siteDescription,
    images: [{ url: shareImage.url, alt: shareImage.alt }]
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
