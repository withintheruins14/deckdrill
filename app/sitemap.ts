import type { MetadataRoute } from "next";
import { SITE_URL, getDemoDecks } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number][] = [["", 1], ["/studio", 0.9], ["/demo", 0.8], ["/voice", 0.7], ["/download", 0.6], ["/legal", 0.3], ["/llms.txt", 0.3]];
  return [
    ...pages.map(([p, priority]) => ({ url: `${SITE_URL}${p}`, changeFrequency: "monthly" as const, priority })),
    ...getDemoDecks().map((d) => ({ url: `${SITE_URL}/demo?deck=${d.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
