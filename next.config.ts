import type { NextConfig } from "next";

// A fully static site: `npm run build` writes plain files to `out/`, which any free static host can serve.
const config: NextConfig = { reactStrictMode: true, devIndicators: false, output: "export", trailingSlash: true, images: { unoptimized: true } };
export default config;
