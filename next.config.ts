import type { NextConfig } from "next";

// Builds a plain static site into /out, so it can be hosted anywhere for free.
const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default config;
