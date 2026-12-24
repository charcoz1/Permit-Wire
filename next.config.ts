import type { NextConfig } from "next";

// A fully static site: `npm run build` writes plain files to `out/`, which any free static host can serve.
// On a free GitHub address the site lives in a sub-folder (/Permit-Wire). With your own domain, leave BASE_PATH unset.
const basePath = process.env.BASE_PATH ?? "";
const config: NextConfig = { basePath, env: { NEXT_PUBLIC_BASE_PATH: basePath }, reactStrictMode: true, devIndicators: false, output: "export", trailingSlash: true, images: { unoptimized: true } };
export default config;
