import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allowed development origins
  allowedDevOrigins: ["localhost", "127.0.0.1"],

  turbopack: {
    root: __dirname, // pins root to the frontend/ folder itself
  },

  // API rewrites
  async rewrites() {
    const apiInternalUrl =
      process.env.API_INTERNAL_URL || "http://localhost:3000";
    return [
      {
        source: "/api/auth/:path*",
        destination: `${apiInternalUrl}/api/auth/:path*`,
      },
    ];
  },
};

export default nextConfig;
