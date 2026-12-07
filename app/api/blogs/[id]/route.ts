import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getViewer } from "@/lib/auth";
import { BlogInputSchema } from "@/lib/blogs";
import { jsonError, parseBody } from "@/lib/api";
import { enforceRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// Updates may touch any subset of the editable fields, and nothing else:
// slug, authorEmail and timestamps are never client-writable.
const BlogUpdateSchema = BlogInputSchema.partial().refine((v) => Object.keys(v).length > 0, {
  message: "No updatable fields provided",
});

function isNotFound(err: unknown): boolean {
  return (err as { code?: string } | null)?.code === "P2025";
}

function revalidateBlog(id: string): void {
  revalidatePath("/blogs");
  revalidatePath(`/blogs/${id}`);
  revalidatePath("/sitemap.xml");
}

export async function GET(req: Request, { params }: RouteParams) {
  const { limited, headers } = enforceRateLimit(req, "read");
  if (limited) return limited;

  try {
    const { id } = await params;
    const blog = await prisma.blog.findUnique({ where: { id } });
    if (!blog) return jsonError("Not found", 404);
    return NextResponse.json(blog, { headers });
  } catch (err) {
    console.error("[Blog GET Error]", err);
    return jsonError("Internal Error", 500);
  }
}

export async function PUT(req: Request, { params }: RouteParams) {
  try {
    const { user, isAdmin } = await getViewer();
    if (!isAdmin) return jsonError("Unauthorized", 403);

    const { limited, headers } = enforceRateLimit(req, "write", user?.id);
    if (limited) return limited;

    const { data, error } = await parseBody(req, BlogUpdateSchema);
    if (error) return error;

    const { id } = await params;
    const blog = await prisma.blog.update({ where: { id }, data });
    revalidateBlog(id);
    return NextResponse.json(blog, { headers });
  } catch (err) {
    if (isNotFound(err)) return jsonError("Not found", 404);
    console.error("[Blog PUT Error]", err);
    return jsonError("Internal Error", 500);
  }
}

export async function DELETE(req: Request, { params }: RouteParams) {
  try {
    const { user, isAdmin } = await getViewer();
    if (!isAdmin) return jsonError("Unauthorized", 403);

    const { limited, headers } = enforceRateLimit(req, "write", user?.id);
    if (limited) return limited;

    const { id } = await params;
    await prisma.blog.delete({ where: { id } });
    revalidateBlog(id);
    return NextResponse.json({ success: true }, { headers });
  } catch (err) {
    if (isNotFound(err)) return jsonError("Not found", 404);
    console.error("[Blog DELETE Error]", err);
    return jsonError("Internal Error", 500);
  }
}
