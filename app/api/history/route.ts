import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { enforceRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const MAX_ATTEMPTS = 200;

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json([]);

    const { limited, headers } = enforceRateLimit(req, "read", userId);
    if (limited) return limited;

    const attempts = await prisma.contestAttempt.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: MAX_ATTEMPTS,
      // The history view never shows submitted code; skip the heavy JSON column.
      select: {
        id: true,
        topic: true,
        correct: true,
        total: true,
        accuracy: true,
        language: true,
        difficulty: true,
        createdAt: true,
      },
    });

    return NextResponse.json(attempts, { headers: { ...headers, "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.warn("[History API] Database unreachable, returning empty attempts list:", error);
    return NextResponse.json([]);
  }
}
