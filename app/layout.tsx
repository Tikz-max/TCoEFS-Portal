import type { Metadata, Viewport } from "next";
import "@fontsource-variable/open-sans";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://portal.tcoefs-unijos.org";
const title = "TCoEFS Portal | TETFund Centre of Excellence in Food Security, University of Jos";
const description =
  "Apply for postgraduate study, register for training and take online courses at the TETFund Centre of Excellence in Food Security, University of Jos, Nigeria.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | TCoEFS Portal" },
  description,
  icons: {
    icon: [
      { url: "/images/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/images/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/images/brand/apple-icon-180.png",
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: siteUrl,
    siteName: "TCoEFS Portal",
    title,
    description,
    images: [{ url: "/images/field/og.jpg", width: 1200, height: 630, alt: "The Centre's team at work on the research farm" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/images/field/og.jpg"] },
};

export const viewport: Viewport = {
  themeColor: "#0b2a1c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
