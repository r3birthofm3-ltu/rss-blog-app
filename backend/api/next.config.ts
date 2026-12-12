import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ["192.168.0.141", "localhost", "127.0.0.1"], // change to your IP in production

  turbopack: {
    root: __dirname, // pins root to the api/ folder itself
  },
};

export default nextConfig;
