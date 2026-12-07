import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { assessCodeWithAI } from "@/lib/ai/service";
import { errorMessage, errorStatus, jsonError, parseBody } from "@/lib/api";
import { enforceRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const DISCLAIMER = "AI-estimated assessment — code was not executed on a sandbox runner.";
const SCORE_LABEL = "AI-estimated score";

const SubmitSchema = z.object({
  question: z.string().max(150).optional(),
  title: z.string().max(150).optional(),
  code: z.string().max(4000, "Code exceeds 4,000 characters limit").default(""),
  language: z.string().max(30).default("python"),
  problemId: z.number().optional(),
  description: z.string().max(2000).default(""),
});

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    const { limited, headers } = enforceRateLimit(req, "ai", userId);
    if (limited) return limited;

    const { data, error } = await parseBody(req, SubmitSchema);
    if (error) return error;

    const userCode = data.code.trim();
    if (!userCode) {
      return NextResponse.json({
        verdict: "Input Error",
        verdictLabel: "Input Error",
        score: 0,
        aiEstimatedScore: 0,
        scoreLabel: SCORE_LABEL,
        feedback: "Empty code submitted. Please write a solution before submitting.",
        isVerified: false,
        disclaimer: DISCLAIMER,
      });
    }

    const assessment = await assessCodeWithAI({
      userId: userId || "anonymous",
      code: userCode,
      language: data.language,
      problemId: data.problemId,
      problemTitle: data.title || data.question || "DSA Problem",
      problemDescription: data.description,
    });

    return NextResponse.json(
      {
        verdict: assessment.verdictLabel,
        verdictLabel: assessment.verdictLabel,
        score: assessment.aiEstimatedScore >= 70 ? 1 : 0, // Legacy 0/1 score
        aiEstimatedScore: assessment.aiEstimatedScore, // 0-100 AI estimate
        scoreLabel: SCORE_LABEL,
        isVerified: false,
        disclaimer: assessment.disclaimer,
        feedback: assessment.summary,
        timeComplexity: assessment.timeComplexity,
        spaceComplexity: assessment.spaceComplexity,
        likelyEdgeCaseFailures: assessment.likelyEdgeCaseFailures,
        confidence: assessment.confidence,
        provider: assessment.provider,
        model: assessment.model,
        cached: assessment.cached,
        assessmentId: assessment.assessmentId,
      },
      { headers }
    );
  } catch (err) {
    console.error("[DSA Submit API Error]", err);
    return jsonError(errorMessage(err, "Failed to assess submission."), errorStatus(err), {
      disclaimer: DISCLAIMER,
    });
  }
}
