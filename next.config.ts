import type { NextConfig } from "next";
import {
  PHASE_PRODUCTION_BUILD,
  PHASE_PRODUCTION_SERVER,
} from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  const isProdPhase =
    phase === PHASE_PRODUCTION_BUILD || phase === PHASE_PRODUCTION_SERVER;
  const isVercel = process.env.VERCEL === "1";

  return {
    distDir: !isVercel && isProdPhase ? ".next-build" : ".next",
    reactStrictMode: true,
    poweredByHeader: false,
    images: {
      formats: ["image/avif", "image/webp"],
      remotePatterns: [
        {
          protocol: "https",
          hostname: "*.supabase.co",
        },
      ],
    },
    async headers() {
      return [
        {
          source: "/(.*)",
          headers: [
            { key: "X-Content-Type-Options", value: "nosniff" },
            { key: "X-Frame-Options", value: "DENY" },
            { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
            {
              key: "Permissions-Policy",
              value: "camera=(), microphone=(), geolocation=()",
            },
            {
              key: "Content-Security-Policy",
              value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self';",
            },
          ],
        },
        {
          source: "/admin/:path*",
          headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
        },
        {
          source: "/api/v1/admin/:path*",
          headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }],
        },
      ];
    },
  };
}
