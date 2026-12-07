import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { SimulateRequestSchema } from "@/lib/ai/types";
import { simulateCodeWithAI } from "@/lib/ai/service";
import { errorMessage, errorStatus, jsonError, parseBody } from "@/lib/api";
import { enforceRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const DISCLAIMER = "Predicted output — code was not executed.";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    const { limited, headers } = enforceRateLimit(req, "ai", userId);
    if (limited) return limited;

    const { data, error } = await parseBody(req, SimulateRequestSchema);
    if (error) return error;

    const { code, language, input, problemTitle } = data;
    const result = await simulateCodeWithAI({
      userId: userId || "anonymous",
      code,
      language,
      input,
      problemTitle,
    });
    return NextResponse.json(result, { headers });
  } catch (err) {
    console.error("[DSA Simulate API Error]", err);
    return jsonError(errorMessage(err, "Failed to simulate code with AI."), errorStatus(err), {
      disclaimer: DISCLAIMER,
    });
  }
}
