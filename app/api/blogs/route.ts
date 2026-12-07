import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getViewer } from "@/lib/auth";
import { BlogInputSchema, slugify } from "@/lib/blogs";
import { jsonError, parseBody } from "@/lib/api";
import { enforceRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { limited, headers } = enforceRateLimit(req, "read");
  if (limited) return limited;

  try {
    const blogs = await prisma.blog.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(blogs, {
      headers: { ...headers, "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch (err) {
    console.error("[Blogs GET Error]", err);
    return jsonError("Failed to fetch blogs", 500);
  }
}

export async function POST(req: Request) {
  try {
    const { user, email, isAdmin } = await getViewer();
    if (!isAdmin || !email) return jsonError("Unauthorized", 403);

    const { limited, headers } = enforceRateLimit(req, "write", user?.id);
    if (limited) return limited;

    const { data, error } = await parseBody(req, BlogInputSchema);
    if (error) return error;

    const blog = await prisma.blog.create({
      data: {
        ...data,
        slug: `${slugify(data.title) || "post"}-${Date.now()}`,
        authorEmail: email,
      },
    });

    revalidatePath("/blogs");
    revalidatePath("/sitemap.xml");
    return NextResponse.json(blog, { headers });
  } catch (err) {
    console.error("[Blogs POST Error]", err);
    return jsonError("Failed to create blog", 500);
  }
}
