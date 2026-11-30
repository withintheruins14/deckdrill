import { DEMO_AUDIO, FAQ, METHODS, PROVIDERS, SITE_NAME, SITE_URL, breakDown, demoEstimate, getDemoDecks } from "@/lib/catalog";

export const dynamic = "force-static";

// Generated from the same data the studio and agent use, so it never drifts. See https://llmstxt.org
export function GET() {
  const example = breakDown("si hubiera vendido la granja aquel primer invierno, hoy estaría en la ciudad");
  const est = demoEstimate("quedar", "pimsleur");

  const body = `# ${SITE_NAME}

> Bring-your-own-keys studio that turns flashcards into Anki decks and long Pimsleur- and Glossika-style audio drills — optionally in your own cloned voice. Keys stay in the visitor's browser; a stateless relay forwards each request to one provider and stores nothing.

Website: ${SITE_URL}
Studio: ${SITE_URL}/studio · Your voice: ${SITE_URL}/voice · Demo: ${SITE_URL}/demo · Desktop app (Mac, Windows): ${SITE_URL}/download · Terms, privacy, licenses: ${SITE_URL}/legal
MCP server (read-only, Streamable HTTP): ${SITE_URL}/api/mcp — tools \`get_methodology\`, \`break_down_sentence\`, \`estimate_drill\`, \`build_drill_script\`, \`list_demo_decks\`, \`get_demo_cards\`, \`get_faq\`.

## Drill styles

### ${METHODS.pimsleur.name}
${METHODS.pimsleur.summary}
${METHODS.pimsleur.why}

### ${METHODS.glossika.name}
${METHODS.glossika.summary}
${METHODS.glossika.why}

${METHODS.together}

Pauses: ${METHODS.pauses}

## Backchaining example

"${example.sentence}" → ${example.chunks.map((c) => `"${c}"`).join(" → ")} → full sentence

## Research

${METHODS.evidence.map((e) => `- ${e}`).join("\n")}

## Providers

- Card writing (visitor's key): ${PROVIDERS.llm.map((p) => `${p.name} (default ${p.defaultModel})`).join(", ")}
- Voices (visitor's key): ${PROVIDERS.tts.map((p) => `${p.name} — ${p.note}`).join(" ")}
- No key: ${PROVIDERS.fallback}

## Demo decks (Mexican Spanish, set on a small farm)

${getDemoDecks().map((d) => `- ${d.name}: ${d.cards} cards${DEMO_AUDIO[d.slug] ? ` · audio previews ${SITE_URL}${DEMO_AUDIO[d.slug]!.pimsleur}, ${SITE_URL}${DEMO_AUDIO[d.slug]!.glossika}` : ""}`).join("\n")}
${est ? `\nExample: a Pimsleur-style drill of the ${est.cards}-card Quedar deck runs about ${Math.round(est.minutes)} minutes and needs about ${est.speakerCharacters.toLocaleString("en-US")} characters of target-language speech.` : ""}

## FAQ

${FAQ.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}
`;

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
