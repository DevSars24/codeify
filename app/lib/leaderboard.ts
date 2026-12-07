import { clerkClient } from "@clerk/nextjs/server";
import prisma from "./prisma";

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  userImage: string | null;
  xp: number;
  contestCount: number;
  tier: string;
  tierColor: string;
}

const XP_PER_CORRECT = 10;
const TOP_N = 10;

const HIGH = "var(--foreground)";
const LOW = "var(--muted-foreground)";

// Ordered highest first; the first tier whose threshold is met wins.
const TIERS = [
  { min: 2000, tier: "Grandmaster", color: HIGH },
  { min: 1500, tier: "Master", color: HIGH },
  { min: 1000, tier: "Expert", color: HIGH },
  { min: 500, tier: "Candidate", color: LOW },
  { min: 200, tier: "Specialist", color: LOW },
  { min: 50, tier: "Knight", color: LOW },
  { min: 0, tier: "Novice", color: LOW },
] as const;

export function getRatingTier(xp: number): { tier: string; color: string } {
  const match = TIERS.find((t) => xp >= t.min) ?? TIERS[TIERS.length - 1];
  return { tier: match.tier, color: match.color };
}

/**
 * Top players by total correct answers, with display names from Clerk.
 * Throws if the database is unreachable; callers decide how to degrade.
 */
export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const rows = await prisma.contestAttempt.groupBy({
    by: ["userId"],
    _sum: { correct: true },
    _count: { id: true },
    orderBy: { _sum: { correct: "desc" } },
    take: TOP_N,
  });

  const userIds = rows.map((row) => row.userId);
  const users = new Map<string, { firstName?: string | null; username?: string | null; imageUrl?: string }>();

  if (userIds.length > 0) {
    try {
      // One batched lookup instead of a request per row.
      const clerk = await clerkClient();
      const response = await clerk.users.getUserList({ userId: userIds, limit: userIds.length });
      const list = Array.isArray(response) ? response : response?.data || [];
      list.forEach((u) => users.set(u.id, u));
    } catch (err) {
      console.error("[leaderboard] Clerk batch fetch failed:", err);
    }
  }

  return rows.map((row, index) => {
    const xp = (row._sum.correct || 0) * XP_PER_CORRECT;
    const { tier, color } = getRatingTier(xp);
    const user = users.get(row.userId);
    return {
      rank: index + 1,
      userId: row.userId,
      userName: user ? user.firstName || user.username || "Anonymous" : "Unknown User",
      userImage: user?.imageUrl ?? null,
      xp,
      contestCount: row._count.id,
      tier,
      tierColor: color,
    };
  });
}
