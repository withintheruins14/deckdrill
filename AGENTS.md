<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# deckdrill

- Shared data lives in `lib/catalog.ts`; the on-site agent (`lib/agent.ts`), the MCP server (`app/api/mcp`) and `/llms.txt` all read from it. Change behavior there, not in three places.
- Drill logic is pure TypeScript in `lib/drill/` and is tested against the original Python pipeline (`npm test`). Keep `chunkSentence` byte-for-byte compatible.
- Visitor keys never touch server storage: they arrive in the `x-user-key` header and are forwarded to one fixed host per route in `app/api/relay/*` and `app/api/cards`. Don't add routes that take a URL from the client.
- Audio is rendered and MP3-encoded in the browser (`lib/audio/`). Rendered lines are cached in IndexedDB keyed by `clipKey()`.
