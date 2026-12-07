import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { MentorExplanationRequestSchema } from "@/lib/ai/types";
import { explainWithMentorAI } from "@/lib/ai/service";
import { errorMessage, errorStatus, jsonError, parseBody } from "@/lib/api";
import { enforceRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    const { limited, headers } = enforceRateLimit(req, "ai", userId);
    if (limited) return limited;

    const { data, error } = await parseBody(req, MentorExplanationRequestSchema);
    if (error) return error;

    const result = await explainWithMentorAI({ userId: userId || "anonymous", ...data });
    return NextResponse.json(result, { headers });
  } catch (err) {
    console.error("[DSA Mentor Explanation Error]", err);
    return jsonError(errorMessage(err, "Failed to generate mentor explanation."), errorStatus(err));
  }
}
