import { resolve } from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
  },
  allowedDevOrigins: ["172.20.10.2"],
  typescript: {
    ignoreBuildErrors: false,
  },
  turbopack: {
    root: resolve(process.cwd()),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;