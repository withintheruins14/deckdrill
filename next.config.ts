import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sql.js ships a wasm file that the browser fetches from /sql-wasm.wasm (copied into public/).
  serverExternalPackages: ["sql.js"],

  // Video transcripts are plain-text files in public/transcripts/ (written by Daily Desk when a video is published).
  // /transcripts and /transcripts/<series> serve that folder's index.txt.
  async rewrites() {
    return [
      { source: "/transcripts", destination: "/transcripts/index.txt" },
      { source: "/transcripts/:series", destination: "/transcripts/:series/index.txt" },
    ];
  },
  async headers() {
    return [
      {
        source: "/transcripts/:path*",
        headers: [
          { key: "Content-Type", value: "text/plain; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
        ],
      },
      { source: "/transcripts", headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }] },
    ];
  },
};

export default nextConfig;
