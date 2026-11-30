import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#2e5b4f", borderRadius: 14, color: "#e8b931", fontSize: 44, fontWeight: 700 }}>
        d
      </div>
    ),
    size,
  );
}
