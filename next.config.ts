import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // image Docker uniquement : sans NEXT_OUTPUT, la compilation reste celle d avant
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cmsassets.rgpub.io",
      },
    ],
  },
};

export default nextConfig;
