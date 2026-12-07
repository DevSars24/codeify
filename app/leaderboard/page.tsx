import type { Metadata } from "next";
import { Trophy } from "lucide-react";
import Navbar from "@/components/Navbar";
import LeaderboardList from "@/components/LeaderboardList";
import { getLeaderboard, type LeaderboardEntry } from "@/lib/leaderboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "Top developers ranked by practice XP earned from AI-assessed DSA challenges.",
};

export default async function LeaderboardPage() {
  let leaderboard: LeaderboardEntry[] = [];
  try {
    leaderboard = await getLeaderboard();
  } catch (error) {
    console.error("Failed to query leaderboard:", error);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 md:px-6 pt-28 pb-20">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-muted border border-border text-xs font-medium text-muted-foreground mb-4">
            <Trophy size={14} className="text-primary" /> Global rankings
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight mb-3">Leaderboard</h1>
          <p className="text-muted-foreground text-sm">Top developers ranked by practice XP earned from AI-assessed DSA challenges.</p>
        </div>
        <LeaderboardList leaderboard={leaderboard} />
      </main>
    </div>
  );
}
