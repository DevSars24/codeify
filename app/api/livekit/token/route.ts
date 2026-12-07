import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { AccessToken } from "livekit-server-sdk";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { jsonError, parseBody } from "@/lib/api";
import { enforceRateLimit } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const TokenSchema = z.object({
  roomName: z.string().min(1, "Room name is required").max(120),
  participantName: z.string().max(80).nullish(),
});

export async function POST(request: Request) {
  try {
    const user = await currentUser();
    if (!user) return jsonError("Unauthorized", 401);

    const { limited, headers } = enforceRateLimit(request, "sensitive", user.id);
    if (limited) return limited;

    const { data, error } = await parseBody(request, TokenSchema);
    if (error) return error;

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;
    if (!apiKey || !apiSecret) return jsonError("LiveKit not configured", 500);

    // Only mint tokens for rooms that belong to a session that is live right
    // now. Without this, any signed-in user could open an arbitrary room.
    const session = await prisma.liveSession.findUnique({
      where: { roomName: data.roomName },
      select: { status: true },
    });
    if (!session) return jsonError("Session not found", 404);
    if (session.status !== "live") return jsonError("This session is not live right now.", 403);

    const token = new AccessToken(apiKey, apiSecret, {
      identity: user.id,
      name: data.participantName || user.firstName || "Participant",
      ttl: "2h",
    });
    token.addGrant({ roomJoin: true, room: data.roomName, canPublish: true, canSubscribe: true });

    return NextResponse.json({ token: await token.toJwt() }, { headers });
  } catch (err) {
    console.error("[LiveKit Token Error]", err);
    return jsonError("Failed to generate token", 500);
  }
}
