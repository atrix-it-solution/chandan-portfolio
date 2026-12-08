import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: the whole site is plain HTML/CSS/JS in `out/`,
  // so it can be hosted for free on Render as a Static Site (no cold starts).
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
