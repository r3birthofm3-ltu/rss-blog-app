import { NextResponse, NextRequest } from "next/server";
import Parser from "rss-parser";
import { cors } from "@/app/api/lib/cors";
import { prisma } from "@/app/api/lib/prisma";
import { resolveClientId } from "@/app/api/lib/clientId";

const parser = new Parser();

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const feedUrl = searchParams.get("url");

  if (!feedUrl) {
    return cors(
      NextResponse.json({ error: "Select a feed to view" }, { status: 400 }),
    );
  }

  const response = NextResponse.json({});
  const clientId = await resolveClientId(req, response);

  const feed = await prisma.feed.upsert({
    where: { url: feedUrl },
    update: {},
    create: { url: feedUrl, isPreset: false },
  });

  try {
    const parsed = await parser.parseURL(feedUrl);
    const items = parsed.items.slice(0, 5).map((item) => ({
      title: item.title,
      link: item.link,
      pubDate: item.pubDate,
    }));

    await prisma.feedRequestLog.create({
      data: { feedId: feed.id, clientId, statusCode: 200, success: true },
    });
    await prisma.feed.update({
      where: { id: feed.id },
      data: { status: "UP", lastCheckedAt: new Date(), lastError: null },
    });

    const finalResponse = cors(NextResponse.json(items));
    response.cookies.getAll().forEach((c) => finalResponse.cookies.set(c));
    return finalResponse;
  } catch (error) {
    console.error("RSS fetch error:", error);

    await prisma.feedRequestLog.create({
      data: { feedId: feed.id, clientId, statusCode: 500, success: false },
    });
    await prisma.feed.update({
      where: { id: feed.id },
      data: {
        status: "DOWN",
        lastCheckedAt: new Date(),
        lastError: error instanceof Error ? error.message : "Unknown error",
      },
    });

    const finalResponse = cors(
      NextResponse.json({ error: "Failed to fetch RSS feed" }, { status: 500 }),
    );
    response.cookies.getAll().forEach((c) => finalResponse.cookies.set(c));
    return finalResponse;
  }
}
