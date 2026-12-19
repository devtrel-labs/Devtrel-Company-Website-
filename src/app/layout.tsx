import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

const title = "Devtrel — Development without limits";
const description =
  "Devtrel builds, protects and grows digital products: web and mobile development, AI automation, cybersecurity and compliance, and SEO and digital growth.";

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: "DevTrel Technologies" }],
  openGraph: { title, description, siteName: "Devtrel", type: "website" },
  icons: { icon: { url: "/motion/favicon.svg", type: "image/svg+xml" } },
};

export const viewport: Viewport = {
  themeColor: "#ffca0a",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          as="font"
          href="/story/type/SchibstedGrotesk.woff2"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          as="font"
          href="/story/type/BricolageGrotesque.woff2"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
