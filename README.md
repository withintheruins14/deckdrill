# deckdrill

Bring-your-own-keys studio that turns flashcards into Anki decks and long Pimsleur- and
Glossika-style audio drills, optionally in the learner's own cloned voice.

- **Studio** (`/studio`): write cards with your Anthropic / OpenAI / Gemini key, or import an
  `.apkg`; choose voices (ElevenLabs or Azure Speech with your key, your own clone, or the
  device's system voices); render drill MP3s in the browser; export an `.apkg` with audio or
  with Anki's built-in `{{tts}}` voice, or push straight into Anki via AnkiConnect.
- **Your voice** (`/voice`): record ~2 minutes, confirm consent, clone into your own ElevenLabs account.
- **Demo** (`/demo`): four Mexican Spanish decks set on a small farm (`lib/demo/farm.json`), plus 4-minute drill previews for any deck listed in `DEMO_AUDIO`.
- **Agent layer**: on-site help agent (`lib/agent.ts`, `/api/chat`, capped, on the site's AI
  Gateway key) with a Resend email tool; read-only MCP server at `/api/mcp`; generated `/llms.txt`.
  All three read from `lib/catalog.ts`.

## Run it

```bash
npm install
cp .env.example .env.local   # fill in what you need
npm run dev                  # http://localhost:3000
npm test                     # drill pipeline + .apkg round-trip (REAL_APKG=deck.apkg adds an import test)
```

Deploy on Vercel. Set `NEXT_PUBLIC_SITE_URL`, and for email `RESEND_API_KEY` + `CONTACT_EMAIL_TO`
(+ `CONTACT_EMAIL_FROM` once you've verified a domain in Resend). The chat agent uses the
project's AI Gateway automatically on Vercel; locally set `AI_GATEWAY_API_KEY`.

## How keys are handled

Keys are kept in the browser (sessionStorage, or localStorage if the visitor ticks "remember").
Each request sends the key in an `x-user-key` header to a relay route that forwards it to one
fixed provider host (`app/api/relay/*`, `app/api/cards`) and stores nothing. Nothing in the relay
accepts a URL from the client.

## How audio is made

`lib/drill/` builds the schedule (pure TypeScript, tested to match the original Python pipeline
chunk-for-chunk on all 120 demo cards). `lib/audio/assemble.ts` fetches each unique line once
(cached in IndexedDB, so re-rendering and deck export reuse it), trims silence, applies one static
gain to −1 dBFS plus a faint room tone, and encodes MP3 with lamejs — all in the browser.
System voices can't be recorded, so they play live instead (`lib/audio/live.ts`).

## Notes

- Vercel limits request bodies to ~4.5 MB, so voice samples are MP3-encoded in the browser
  before upload (about four minutes max).
- The default model IDs in `lib/providers/catalog.ts` are editable per visitor under Keys.
- Demo images from the original decks are game art and are intentionally not included.
