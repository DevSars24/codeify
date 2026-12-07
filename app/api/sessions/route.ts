import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getViewer } from "@/lib/auth";
import { ADMIN_EMAIL } from "@/lib/config";
import { jsonError, parseBody } from "@/lib/api";
import { enforceRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const CreateSessionSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().max(2000).nullish(),
  scheduledAt: z.coerce.date({ message: "A valid scheduled time is required" }),
  duration: z.coerce.number().int().min(1).max(600).nullish(),
  maxParticipants: z.coerce.number().int().min(1).max(1000).nullish(),
});

// GET all sessions
export async function GET(request: Request) {
  const { limited, headers } = enforceRateLimit(request, "read");
  if (limited) return limited;

  try {
    const sessions = await prisma.liveSession.findMany({ orderBy: { scheduledAt: "asc" } });
    return NextResponse.json(sessions, { headers });
  } catch (err) {
    console.error("[Sessions GET Error]", err);
    return jsonError("Failed to fetch sessions", 500);
  }
}

// POST - Create new session (admin only)
export async function POST(request: Request) {
  try {
    const { user, isAdmin } = await getViewer();
    if (!isAdmin) return jsonError("Unauthorized", 401);

    const { limited, headers } = enforceRateLimit(request, "write", user?.id);
    if (limited) return limited;

    const { data, error } = await parseBody(request, CreateSessionSchema);
    if (error) return error;

    const session = await prisma.liveSession.create({
      data: {
        title: data.title,
        description: data.description || "",
        // Room names double as join secrets, so use a CSPRNG.
        roomName: `cs-${Date.now()}-${randomBytes(6).toString("hex")}`,
        scheduledAt: data.scheduledAt,
        duration: data.duration ?? 60,
        maxParticipants: data.maxParticipants ?? 50,
        hostEmail: ADMIN_EMAIL,
        status: "scheduled",
      },
    });

    return NextResponse.json(session, { status: 201, headers });
  } catch (err) {
    console.error("[Sessions POST Error]", err);
    return jsonError("Failed to create session", 500);
  }
}
