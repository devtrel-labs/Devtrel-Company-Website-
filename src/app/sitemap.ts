import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://devtrels-apex.chicfennel5.chatgpt.site";
  return [
    "/",
    "/services",
    "/solutions",
    "/about",
    "/contact",
    "/book-a-meeting",
    "/privacy",
    "/terms",
  ].map((path) => ({ url: new URL(path, base).href }));
}
