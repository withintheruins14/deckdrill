import type { MetadataRoute } from "next";
import fs from "node:fs";
import path from "node:path";
import { SITE_URL, getDemoDecks } from "@/lib/catalog";

// Video transcripts (public/transcripts, written by Daily Desk): the library index, each series and each transcript.
type TranscriptManifest = { series: Record<string, { episodes: Record<string, { date?: string; styles: Record<string, string> }> }> };
function transcriptUrls(): MetadataRoute.Sitemap {
  let man: TranscriptManifest;
  try { man = JSON.parse(fs.readFileSync(path.join(process.cwd(), "transcripts-manifest.json"), "utf8")); } catch { return []; }
  const base = `${SITE_URL}/transcripts`;
  return [
    { url: base, changeFrequency: "daily", priority: 0.5 },
    ...Object.entries(man.series).flatMap(([slug, s]) => [
      { url: `${base}/${slug}`, changeFrequency: "weekly" as const, priority: 0.4 },
      ...Object.entries(s.episodes).flatMap(([ep, e]) => Object.keys(e.styles).map((st) => ({
        url: `${base}/${slug}/${ep}-${st}.txt`, lastModified: e.date, changeFrequency: "yearly" as const, priority: 0.3 }))),
    ]),
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number][] = [["", 1], ["/studio", 0.9], ["/demo", 0.8], ["/voice", 0.7], ["/download", 0.6], ["/legal", 0.3], ["/llms.txt", 0.3]];
  return [
    ...pages.map(([p, priority]) => ({ url: `${SITE_URL}${p}`, changeFrequency: "monthly" as const, priority })),
    ...getDemoDecks().map((d) => ({ url: `${SITE_URL}/demo?deck=${d.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...transcriptUrls(),
  ];
}
