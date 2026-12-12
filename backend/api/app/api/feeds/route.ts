import { NextRequest, NextResponse } from "next/server";
import { cors } from "@/app/api/lib/cors";
import { prisma } from "@/app/api/lib/prisma";
import { feedAddSchema } from "@/app/api/lib/valildation";
import { handleApiError } from "@/app/api/lib/errors";
import { checkFeedHealth } from "@/app/api/lib/feedHealth";
import { withRequestLog } from "@/app/api/lib/requestLogger";
import { feedService } from "@/app/api/services/feed.service";
import { authMiddleware } from "@/app/middleware/auth";
import { createFeedWithTitle } from "@/app/api/lib/feedHealth";

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export const GET = withRequestLog(async () => {
  try {
    const feeds = await prisma.feed.findMany({
      orderBy: [{ isPreset: "desc" }, { createdAt: "desc" }],
      include: { _count: { select: { requests: true } } },
    });
    return cors(NextResponse.json({ feeds }));
  } catch (error) {
    return handleApiError(error, "List feeds error");
  }
});

export const POST = withRequestLog(async (req: NextRequest) => {
  try {
    const body = await req.json();
    const { url, title } = feedAddSchema.parse(body);

    const feed = await createFeedWithTitle(url, title);

    // Check health immediately so the UI has a status right away, not "UNKNOWN" until the next cycle
    await checkFeedHealth(feed.id, feed.url);
    const updated = await prisma.feed.findUnique({ where: { id: feed.id } });

    return cors(NextResponse.json({ feed: updated }, { status: 201 }));
  } catch (error) {
    return handleApiError(error, "Add feed error");
  }
});

export const DELETE = withRequestLog(async (req: NextRequest) => {
  const user = await authMiddleware(req);
  if (!user) {
    return cors(
      NextResponse.json({ message: "Not authenticated" }, { status: 401 }),
    );
  }

  try {
    const { url } = await req.json();
    if (!url) {
      return cors(
        NextResponse.json({ message: "url is required" }, { status: 400 }),
      );
    }
    await feedService.deleteByUrl(user, url);
    return cors(NextResponse.json({ message: "Deleted" }));
  } catch (error) {
    return handleApiError(error, "Delete feed error");
  }
});
