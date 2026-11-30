import { ImageResponse } from "next/og";

export const alt = "deckdrill — Anki decks and Pimsleur- and Glossika-style audio drills, in your own voice";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const chunks = ["la granja", "vendido la granja", "si hubiera vendido la granja"];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#e7ece4", color: "#1e2a2b" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 40, fontWeight: 700 }}>
          <div style={{ width: 64, height: 64, display: "flex", alignItems: "center", justifyContent: "center", background: "#2e5b4f", color: "#e8b931", borderRadius: 14 }}>d</div>
          deckdrill
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.08, maxWidth: 1000 }}>Turn your flashcards into audio drills you can speak along with.</div>
          <div style={{ display: "flex", gap: 16 }}>
            {chunks.map((c) => (
              <div key={c} style={{ display: "flex", padding: "10px 20px", border: "2px solid #2e5b4f", borderRadius: 999, color: "#2e5b4f", fontSize: 28 }}>{c}</div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#3c4a49" }}>Anki decks · Pimsleur- and Glossika-style drills · your own cloned voice</div>
      </div>
    ),
    size,
  );
}
