import type { NextConfig } from "next";

// Only proxy /api to a separate backend when BACKEND_API_URL is explicitly set
// (local development). In production the built-in Next.js API routes are used.
const backendApiUrl = process.env.BACKEND_API_URL;

const nextConfig: NextConfig = backendApiUrl
  ? {
      async rewrites() {
        return [
          {
            source: "/api/:path*",
            destination: `${backendApiUrl.replace(/\/$/, "")}/api/:path*`,
          },
        ];
      },
    }
  : {};

export default nextConfig;
