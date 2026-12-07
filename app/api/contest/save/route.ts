import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { errorMessage, jsonError, parseBody } from "@/lib/api";
import { enforceRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const GUEST_USER_ID = "guest_developer";

const SaveSchema = z
  .object({
    topic: z.string().min(1).max(60),
    language: z.string().min(1).max(30),
    difficulty: z.string().max(20).nullish(),
    correct: z.number().int().min(0).max(50),
    total: z.number().int().min(1).max(50),
    accuracy: z.number().min(0).max(100),
    submissions: z.record(z.string(), z.string().max(8000).nullish()).nullish(),
  })
  .refine((v) => v.correct <= v.total, { message: "correct cannot exceed total", path: ["correct"] });

export async function POST(req: Request) {
  try {
    const { userId: authUserId } = await auth();
    const { limited, headers } = enforceRateLimit(req, "write", authUserId);
    if (limited) return limited;

    const { data, error } = await parseBody(req, SaveSchema);
    if (error) return error;

    const record = {
      userId: authUserId || GUEST_USER_ID,
      topic: data.topic,
      correct: data.correct,
      total: data.total,
      // Derive accuracy server-side so it always agrees with correct/total.
      accuracy: Math.round((data.correct / data.total) * 100),
      language: data.language,
      difficulty: data.difficulty ?? undefined,
      submissions: data.submissions ?? undefined,
    };

    try {
      const attempt = await prisma.contestAttempt.create({ data: record });
      return NextResponse.json(attempt, { headers });
    } catch (dbErr) {
      // The hosted database pauses when idle. Let the user finish the round
      // rather than failing the whole contest on a save.
      console.warn("[Contest Save API] Database unreachable:", errorMessage(dbErr, "unknown"));
      return NextResponse.json(
        { id: `offline-${Date.now()}`, ...record, createdAt: new Date().toISOString(), offlineSaved: true },
        { headers }
      );
    }
  } catch (err) {
    console.error("[Contest Save API Error]", err);
    return jsonError("Failed to save contest attempt.", 500);
  }
}
