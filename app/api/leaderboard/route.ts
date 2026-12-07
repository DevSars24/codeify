import { NextResponse } from "next/server";
import { getLeaderboard } from "@/lib/leaderboard";
import { enforceRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { limited, headers } = enforceRateLimit(req, "read");
  if (limited) return limited;

  try {
    const leaderboard = await getLeaderboard();
    return NextResponse.json(leaderboard, {
      // Rankings move slowly; let the CDN absorb repeat hits for a minute.
      headers: { ...headers, "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch (error) {
    console.warn(
      "[Leaderboard API] Database unreachable, returning empty leaderboard:",
      error instanceof Error ? error.message : error
    );
    return NextResponse.json([], { headers });
  }
}
