import type { MetadataRoute } from "next";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/packages",
    "/gallery",
    "/about",
    "/contact",
    "/group-booking",
    "/privacy",
  ].map((path) => ({
    url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}${path}`,
    changeFrequency: "weekly",
    priority: path ? 0.7 : 1,
  }));
}
