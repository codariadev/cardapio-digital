import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  allowedDevOrigins: ["*.devtunnels.ms", "*.app.github.dev", "192.168.*.*"],
  experimental: {
    serverActions: {
      allowedOrigins: [
        "localhost:3000",
        "*.devtunnels.ms",
        "*.app.github.dev",
        "192.168.*.*:3000",
      ],
    },
  },
};

export default nextConfig;
