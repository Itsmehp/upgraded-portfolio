import type { NextConfig } from "next";

// Every page is static, so export plain files. No Node.js server runs in
// production; nginx serves the contents of `out/`.
const nextConfig: NextConfig = {
  output: "export",
  reactCompiler: true,
  images: { unoptimized: true },
};

export default nextConfig;
