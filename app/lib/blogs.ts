import { cache } from "react";
import { z } from "zod";
import prisma from "./prisma";

export interface BlogItem {
  id: string;
  title: string;
  content: string;
  imageUrl?: string | null;
  domains: string[];
  source?: string | null;
  pattern?: string | null;
  slug: string;
  createdAt: Date;
  updatedAt?: Date;
}

/** Fields an admin may set. Used for both create and (partially) update. */
export const BlogInputSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  content: z.string().max(200_000).default(""),
  domains: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  source: z.string().max(200).nullish(),
  pattern: z.string().max(200).nullish(),
  imageUrl: z.string().max(2000).nullish(),
});

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

/** Plain-text summary of markdown content, for cards and meta descriptions. */
export function excerpt(markdown: string, maxLength = 160): string {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ") // fenced code
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links keep their label
    .replace(/[#*`>_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

function logDbFallback(scope: string, err: unknown): void {
  const reason = err instanceof Error ? err.message.split("\n")[0] : String(err);
  console.warn(`[${scope}] Database currently unreachable; serving curated articles.`, reason);
}

function searchFallback(query: string): BlogItem[] {
  const q = query.toLowerCase();
  return FALLBACK_BLOGS.filter(
    (blog) =>
      blog.title.toLowerCase().includes(q) ||
      blog.source?.toLowerCase().includes(q) ||
      blog.pattern?.toLowerCase().includes(q) ||
      blog.domains.some((domain) => domain.toLowerCase().includes(q))
  );
}

/**
 * Lists articles, newest first. Falls back to the curated set when the
 * database is not configured, unreachable, or empty.
 */
export async function listBlogs(query = ""): Promise<{ blogs: BlogItem[]; isLiveDb: boolean }> {
  const q = query.trim().slice(0, 100);
  const fallback = () => (q ? searchFallback(q) : FALLBACK_BLOGS);

  if (!process.env.DATABASE_URL) return { blogs: fallback(), isLiveDb: false };

  try {
    const blogs = await prisma.blog.findMany({
      where: q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { source: { contains: q, mode: "insensitive" } },
              { pattern: { contains: q, mode: "insensitive" } },
              { domains: { has: q } },
            ],
          }
        : undefined,
      orderBy: { createdAt: "desc" },
    });
    return { blogs: blogs.length > 0 ? blogs : fallback(), isLiveDb: true };
  } catch (err) {
    logDbFallback("Blogs", err);
    return { blogs: fallback(), isLiveDb: false };
  }
}

/**
 * Loads one article by id. Wrapped in React `cache` so `generateMetadata`
 * and the page share a single query per request.
 */
export const getBlog = cache(async (id: string): Promise<BlogItem | null> => {
  if (process.env.DATABASE_URL) {
    try {
      const blog = await prisma.blog.findUnique({ where: { id } });
      if (blog) return blog;
    } catch (err) {
      logDbFallback("Blog", err);
    }
  }
  return FALLBACK_BLOGS.find((blog) => blog.id === id) ?? null;
});

/** Minimal listing for the sitemap. */
export async function listBlogsForSitemap(): Promise<{ id: string; updatedAt: Date }[]> {
  const fallback = FALLBACK_BLOGS.map((b) => ({ id: b.id, updatedAt: b.createdAt }));
  if (!process.env.DATABASE_URL) return fallback;

  try {
    const rows = await prisma.blog.findMany({
      select: { id: true, updatedAt: true },
      orderBy: { createdAt: "desc" },
      take: 5000,
    });
    return rows.length > 0 ? rows : fallback;
  } catch (err) {
    logDbFallback("Sitemap", err);
    return fallback;
  }
}

export const FALLBACK_BLOGS: BlogItem[] = [
  {
    id: "blog-dp-1",
    title: "Mastering Dynamic Programming: From Memoization to State Machines",
    content: "Dynamic programming becomes intuitive once you recognize recurrence relations and state boundaries. In this deep dive, we walk through 0/1 knapsack, interval DP, and tree DP with optimal space-saving techniques.",
    imageUrl: "/assets/DSA-arena.jpg",
    domains: ["DSA", "Algorithms"],
    source: "CodeSaarthi Insights",
    pattern: "Dynamic Programming",
    slug: "mastering-dynamic-programming",
    createdAt: new Date("2026-03-15"),
  },
  {
    id: "blog-ai-2",
    title: "Building Resilient Multi-Model AI Pipelines with Groq & Gemini",
    content: "How round-robin API key pooling across Groq LPUs paired with automatic Gemini fallbacks eliminates 429 rate limit spikes, minimizes API costs, and delivers sub-200ms latency on code execution simulations.",
    imageUrl: "/assets/DSAcontest.jpg",
    domains: ["AI Systems", "Groq"],
    source: "System Architecture",
    pattern: "Multi-Model Fallback",
    slug: "resilient-multi-model-ai-pipelines",
    createdAt: new Date("2026-03-20"),
  },
  {
    id: "blog-sys-3",
    title: "Real-time Collaborative Code Editors with WebRTC and LiveKit",
    content: "Exploring low-latency audio/video tracks, peer data channels, and state synchronization needed to run live peer-coding classrooms without server bottlenecks.",
    imageUrl: "/assets/webdev.jpeg",
    domains: ["WebRTC", "Live Coding"],
    source: "LiveKit Engineering",
    pattern: "Realtime Collaboration",
    slug: "realtime-collaborative-editors",
    createdAt: new Date("2026-03-25"),
  },
];
