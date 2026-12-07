import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { z } from "zod";
import { DEV_QUESTION_BANK } from "@/lib/questionBank2";
import { clampInt, parseBody, sample } from "@/lib/api";
import { enforceRateLimit } from "@/lib/rateLimit";

const DEFAULT_CATEGORY = "web";

const GenerateSchema = z.object({
  category: z.string().max(40).nullish(),
  count: z.unknown(),
});

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    const { limited, headers } = enforceRateLimit(req, "read", userId);
    if (limited) return limited;

    const { data, error } = await parseBody(req, GenerateSchema);
    if (error) return error;

    const category = (data.category ?? DEFAULT_CATEGORY).toLowerCase();
    const bank = Object.hasOwn(DEV_QUESTION_BANK, category)
      ? DEV_QUESTION_BANK[category]
      : DEV_QUESTION_BANK[DEFAULT_CATEGORY];

    return NextResponse.json({ success: true, tasks: sample(bank, clampInt(data.count, 1, 10, 5)) }, { headers });
  } catch (err) {
    console.error("[Dev Generate API Error]", err);
    return NextResponse.json({ success: false, message: "Failed to fetch tasks" }, { status: 500 });
  }
}
