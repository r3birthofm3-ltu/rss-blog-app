import { prisma } from "@/app/api/lib/prisma";
import { NotFoundError, ForbiddenError } from "@/app/api/lib/errors";

type ActingUser = { id: number; role: string };

export const feedService = {
  async deleteByUrl(actingUser: ActingUser, url: string) {
    if (actingUser.role !== "ADMIN") throw new ForbiddenError();

    const feed = await prisma.feed.findUnique({ where: { url } });
    if (!feed) throw new NotFoundError("Feed not found");

    await prisma.feed.delete({ where: { id: feed.id } });
  },
};
