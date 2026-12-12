import Parser from "rss-parser";
import { prisma } from "./prisma";

const parser = new Parser();

export const PRESET_FEEDS = [
  { url: "https://techcrunch.com/feed/", title: "Tech Crunch" },
  { url: "https://www.theverge.com/rss/index.xml", title: "The Verge" },
  {
    url: "https://www.reddit.com/r/technology/.rss",
    title: "Reddit: r/technology",
  },
];

export async function ensurePresetFeeds() {
  for (const preset of PRESET_FEEDS) {
    await prisma.feed.upsert({
      where: { url: preset.url },
      update: {},
      create: { url: preset.url, title: preset.title, isPreset: true },
    });
  }
}

export async function checkFeedHealth(feedId: number, url: string) {
  try {
    await parser.parseURL(url);
    await prisma.feed.update({
      where: { id: feedId },
      data: { status: "UP", lastCheckedAt: new Date(), lastError: null },
    });
  } catch (error) {
    await prisma.feed.update({
      where: { id: feedId },
      data: {
        status: "DOWN",
        lastCheckedAt: new Date(),
        lastError: error instanceof Error ? error.message : "Unknown error",
      },
    });
  }
}

export async function checkAllFeeds() {
  const feeds = await prisma.feed.findMany();
  await Promise.all(feeds.map((f) => checkFeedHealth(f.id, f.url)));
}

let healthCheckStarted = false;

export function startFeedHealthLoop(intervalMs = 5 * 60 * 1000) {
  if (healthCheckStarted) return;
  healthCheckStarted = true;

  ensurePresetFeeds()
    .then(checkAllFeeds)
    .catch((err) => console.error("Initial feed health check failed:", err));

  setInterval(() => {
    checkAllFeeds().catch((err) =>
      console.error("Feed health check failed:", err),
    );
  }, intervalMs);
}

export async function createFeedWithTitle(url: string, manualTitle?: string) {
  let resolvedTitle = manualTitle;

  if (!resolvedTitle) {
    try {
      const parsed = await parser.parseURL(url);
      resolvedTitle = parsed.title || undefined;
    } catch {
      // Feed might be down/unreachable at add-time — that's fine,
      // it'll get picked up by the next health check cycle instead.
      resolvedTitle = undefined;
    }
  }

  return prisma.feed.upsert({
    where: { url },
    update: resolvedTitle ? { title: resolvedTitle } : {},
    create: { url, title: resolvedTitle, isPreset: false },
  });
}
