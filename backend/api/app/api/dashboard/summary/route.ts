import { NextResponse } from "next/server";
import { cors } from "@/app/api/lib/cors";
import { prisma } from "@/app/api/lib/prisma";
import { handleApiError } from "@/app/api/lib/errors";

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export async function GET() {
  try {
    const [
      totalRequests,
      totalFeedRequests,
      uniqueClientCount,
      feedCount,
      feeds,
      requestsPerFeedRaw,
      requestsPerClientRaw,
    ] = await Promise.all([
      prisma.requestLog.count(),
      prisma.feedRequestLog.count(),
      prisma.client.count(),
      prisma.feed.count(),
      prisma.feed.findMany({
        select: {
          id: true,
          url: true,
          title: true,
          status: true,
          lastCheckedAt: true,
          lastError: true,
        },
        orderBy: { url: "asc" },
      }),
      prisma.feedRequestLog.groupBy({
        by: ["feedId"],
        _count: { _all: true },
      }),
      prisma.feedRequestLog.groupBy({
        by: ["clientId"],
        _count: { _all: true },
      }),
    ]);

    const feedMap = new Map(feeds.map((f) => [f.id, f]));
    const requestsPerFeed = requestsPerFeedRaw.map((r) => ({
      feed: feedMap.get(r.feedId),
      count: r._count._all,
    }));

    const requestsPerClient = requestsPerClientRaw
      .map((r) => ({ clientId: r.clientId, count: r._count._all }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20); // cap the list — could be large in a real deployment

    const feedStatusSummary = {
      up: feeds.filter((f) => f.status === "UP").length,
      down: feeds.filter((f) => f.status === "DOWN").length,
      unknown: feeds.filter((f) => f.status === "UNKNOWN").length,
    };

    return cors(
      NextResponse.json({
        totalRequests,
        totalFeedRequests,
        uniqueClientCount,
        feedCount,
        feedStatusSummary,
        requestsPerFeed,
        requestsPerClient,
        feeds,
      }),
    );
  } catch (error) {
    return handleApiError(error, "Dashboard summary error");
  }
}
