import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { QUESTION_BANK, type Question } from "@/lib/questionBank";
import { clampInt, parseBody, sample } from "@/lib/api";
import { enforceRateLimit } from "@/lib/rateLimit";

// The UI labels the easiest tier "Basic"; the bank calls it "Easy".
const DIFFICULTY_MAP: Record<string, Question["difficulty"]> = {
  Basic: "Easy",
  Easy: "Easy",
  Medium: "Medium",
  Hard: "Hard",
};

const GenerateSchema = z.object({
  topic: z.string().min(1).max(60),
  difficulty: z.string().max(20).nullish(),
  // Arrives straight from the query string, so accept anything and clamp.
  count: z.unknown(),
});

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    const { limited, headers } = enforceRateLimit(req, "read", userId);
    if (limited) return limited;

    const { data, error } = await parseBody(req, GenerateSchema);
    if (error) return error;

    // Own-property check so "constructor"/"__proto__" can't resolve to
    // something inherited from Object.prototype.
    const bank = Object.hasOwn(QUESTION_BANK, data.topic) ? QUESTION_BANK[data.topic] : undefined;
    if (!bank?.length) {
      return NextResponse.json(
        { success: false, message: `No questions found for topic: ${data.topic}` },
        { status: 404, headers }
      );
    }

    const targetDifficulty = DIFFICULTY_MAP[data.difficulty ?? "Basic"] ?? "Easy";
    const matching = bank.filter((q) => q.difficulty === targetDifficulty);
    const questions = sample(matching.length > 0 ? matching : bank, clampInt(data.count, 1, 10, 1));

    return NextResponse.json({ success: true, questions, source: "static" }, { headers });
  } catch (err) {
    console.error("[DSA Generate API Error]", err);
    return NextResponse.json({ success: false, message: "Failed to fetch questions" }, { status: 500 });
  }
}
