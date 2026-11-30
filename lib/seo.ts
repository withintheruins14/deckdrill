// Structured data for search engines, built from the same catalog the agent and /llms.txt read.
import { FAQ, SITE_NAME, SITE_URL, getDemoDeck } from "./catalog";
import { LANGUAGES } from "./providers/catalog";

export const DESCRIPTION =
  "Turn any Anki deck into MP3 speaking drills in Pimsleur and Glossika style, spoken in a clone of your own voice, native ElevenLabs or Azure voices, or your device's voices. Or have your own AI key write the deck.";

export const KEYWORDS = [
  "Anki deck generator",
  "AI flashcards",
  "Pimsleur method",
  "Glossika",
  "audio language drills",
  "spaced repetition",
  "backchaining",
  "voice cloning",
  "ElevenLabs",
  "learn Spanish",
  "language learning",
];

// Serialized for a <script type="application/ld+json">; escaping `<` keeps card text from closing the tag.
export const ldJson = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

export const homeLd = () => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: SITE_NAME, description: DESCRIPTION, inLanguage: "en" },
    {
      "@type": "WebApplication",
      name: SITE_NAME,
      url: SITE_URL,
      description: DESCRIPTION,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: [
        "Generate Anki cards with your own Anthropic, OpenAI or Gemini key",
        "Import existing .apkg decks",
        "Pimsleur-style backchaining drills with spaced recall",
        "Glossika-style sentence repetition drills",
        "Clone your own voice with ElevenLabs",
        "Export .apkg decks with audio on every card",
      ],
      teaches: LANGUAGES.map((l) => l.name),
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
});

export function demoDeckLd(slug: string, audio?: { pimsleur: string; glossika: string }) {
  const d = getDemoDeck(slug);
  if (!d) return null;
  const url = `${SITE_URL}/demo?deck=${d.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "DefinedTermSet",
        "@id": `${url}#deck`,
        name: `${d.name} — Mexican Spanish Anki deck`,
        url,
        inLanguage: "es-MX",
        hasDefinedTerm: d.cards.map((c) => ({ "@type": "DefinedTerm", name: c.front, description: c.gloss })),
      },
      ...(audio
        ? (["pimsleur", "glossika"] as const).map((k) => ({
            "@type": "AudioObject",
            name: `${d.name} — ${k === "pimsleur" ? "Pimsleur" : "Glossika"}-style drill preview`,
            contentUrl: `${SITE_URL}${audio[k]}`,
            encodingFormat: "audio/mpeg",
            inLanguage: "es-MX",
          }))
        : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Demo decks", item: `${SITE_URL}/demo` },
          { "@type": "ListItem", position: 3, name: d.name, item: url },
        ],
      },
    ],
  };
}
