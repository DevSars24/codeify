import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { AssessRequestSchema } from "@/lib/ai/types";
import { assessCodeWithAI } from "@/lib/ai/service";
import { errorMessage, errorStatus, jsonError, parseBody } from "@/lib/api";
import { enforceRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const DISCLAIMER = "AI-estimated assessment — code was not executed on a sandbox runner.";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    const { limited, headers } = enforceRateLimit(req, "ai", userId);
    if (limited) return limited;

    const { data, error } = await parseBody(req, AssessRequestSchema);
    if (error) return error;

    const result = await assessCodeWithAI({ userId: userId || "anonymous", ...data });
    return NextResponse.json(result, { headers });
  } catch (err) {
    console.error("[DSA Assess API Error]", err);
    return jsonError(errorMessage(err, "Failed to assess code with AI."), errorStatus(err), {
      disclaimer: DISCLAIMER,
    });
  }
}
