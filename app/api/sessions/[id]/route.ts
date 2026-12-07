import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getViewer } from "@/lib/auth";
import { jsonError, parseBody } from "@/lib/api";
import { enforceRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// Explicit allow-list: never pass a raw request body to Prisma, or a caller
// could overwrite columns like roomName or hostEmail.
const UpdateSessionSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    description: z.string().max(2000),
    scheduledAt: z.coerce.date(),
    duration: z.coerce.number().int().min(1).max(600),
    maxParticipants: z.coerce.number().int().min(1).max(1000),
    status: z.enum(["scheduled", "live", "ended"]),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: "No updatable fields provided" });

function isNotFound(err: unknown): boolean {
  return (err as { code?: string } | null)?.code === "P2025";
}

// GET single session
export async function GET(request: Request, { params }: RouteParams) {
  const { limited, headers } = enforceRateLimit(request, "read");
  if (limited) return limited;

  try {
    const { id } = await params;
    const session = await prisma.liveSession.findUnique({ where: { id } });
    if (!session) return jsonError("Session not found", 404);
    return NextResponse.json(session, { headers });
  } catch (err) {
    console.error("[Session GET Error]", err);
    return jsonError("Failed to fetch session", 500);
  }
}

// PUT - Update session (admin only)
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const { user, isAdmin } = await getViewer();
    if (!isAdmin) return jsonError("Unauthorized", 401);

    const { limited, headers } = enforceRateLimit(request, "write", user?.id);
    if (limited) return limited;

    const { data, error } = await parseBody(request, UpdateSessionSchema);
    if (error) return error;

    const { id } = await params;
    const session = await prisma.liveSession.update({ where: { id }, data });
    return NextResponse.json(session, { headers });
  } catch (err) {
    if (isNotFound(err)) return jsonError("Session not found", 404);
    console.error("[Session PUT Error]", err);
    return jsonError("Failed to update session", 500);
  }
}

// DELETE - Delete session (admin only)
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { user, isAdmin } = await getViewer();
    if (!isAdmin) return jsonError("Unauthorized", 401);

    const { limited, headers } = enforceRateLimit(request, "write", user?.id);
    if (limited) return limited;

    const { id } = await params;
    await prisma.liveSession.delete({ where: { id } });
    return NextResponse.json({ success: true }, { headers });
  } catch (err) {
    if (isNotFound(err)) return jsonError("Session not found", 404);
    console.error("[Session DELETE Error]", err);
    return jsonError("Failed to delete session", 500);
  }
}
