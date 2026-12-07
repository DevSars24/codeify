/**
 * Single source of truth for site identity, used by metadata, sitemap,
 * robots, the web manifest and JSON-LD. Safe to import from client code.
 */

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, "");

  // Vercel sets these automatically; prefer the stable production domain.
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercelHost) return `https://${vercelHost}`;

  return "http://localhost:3000";
}

export const siteConfig = {
  name: "CodeSaarthi",
  shortName: "CodeSaarthi",
  title: "CodeSaarthi — AI-Powered Coding Practice, DSA Arena & Code Review",
  description:
    "Practice data structures and algorithms, build real projects, and get instant AI code review in 11 languages. A calm, browser-based workspace for getting better at code.",
  url: resolveSiteUrl(),
  locale: "en_US",
  themeColor: "#0b0d0e",
  keywords: [
    "CodeSaarthi",
    "AI code review",
    "DSA practice",
    "data structures and algorithms",
    "coding interview preparation",
    "online code playground",
    "competitive programming",
    "coding contests",
    "learn to code",
    "AI coding mentor",
    "AI engineering blog",
  ],
  author: {
    name: "Saurabh Singh",
    url: "https://github.com/DevSars24",
  },
} as const;

/** Builds an absolute URL for a site-relative path. */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Routes worth indexing. Everything else sits behind sign-in. */
export const PUBLIC_ROUTES = ["/", "/blogs"] as const;

/** Paths crawlers should stay out of (auth-gated or non-content). */
export const DISALLOWED_PATHS = [
  "/api/",
  "/admin/",
  "/sign-in",
  "/sign-up",
  "/welcome",
  "/home",
  "/dsa",
  "/dev",
  "/contestdsa",
  "/contestdev",
  "/history",
  "/sessions",
  "/tools",
  "/leaderboard",
  "/about",
] as const;
