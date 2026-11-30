import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sql.js ships a wasm file that the browser fetches from /sql-wasm.wasm (copied into public/).
  serverExternalPackages: ["sql.js"],
};

export default nextConfig;
