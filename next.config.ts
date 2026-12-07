import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Camera and mic stay enabled for same-origin use: live sessions need them.
  { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Prisma must stay external so its native engine is not bundled.
  serverExternalPackages: ["@prisma/client"],
  poweredByHeader: false,
  reactStrictMode: true,

  images: {
    // Serve AVIF where supported, then WebP: large savings on hero artwork.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Blog covers can be hosted anywhere, so remote hosts stay open.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },

  experimental: {
    // Tree-shake barrel imports from heavy libraries.
    optimizePackageImports: ["lucide-react", "framer-motion", "recharts", "date-fns", "react-syntax-highlighter"],
  },

  // Ensure Prisma binaries are available in the Vercel runtime.
  outputFileTracingIncludes: {
    "/**": ["./node_modules/.prisma/client/*.node"],
  },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // Static artwork is safe to cache for a long time. A week (plus SWR)
        // rather than "immutable", since these filenames are not hashed.
        source: "/assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
      },
      {
        // API responses are data, not pages: keep them out of search indexes.
        source: "/api/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
};

export default nextConfig;
