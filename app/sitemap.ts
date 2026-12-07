import type { MetadataRoute } from "next";
import { listBlogsForSitemap } from "@/lib/blogs";
import { absoluteUrl } from "@/lib/site";

// Rebuild at most hourly; blog writes also revalidate this path on demand.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await listBlogsForSitemap();
  const newestPost = posts.reduce<Date | undefined>(
    (latest, post) => (!latest || post.updatedAt > latest ? post.updatedAt : latest),
    undefined
  );

  return [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/home"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/blogs"), lastModified: newestPost, changeFrequency: "daily", priority: 0.9 },
    ...posts.map((post) => ({
      url: absoluteUrl(`/blogs/${post.id}`),
      lastModified: post.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
