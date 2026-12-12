import { prisma } from "@/app/api/lib/prisma";
import { roleUpdateSchema } from "@/app/api/lib/valildation";
import { NotFoundError, ForbiddenError } from "@/app/api/lib/errors";

type ActingUser = { id: number; role: string };

function assertAdmin(actingUser: ActingUser) {
  if (actingUser.role !== "ADMIN") throw new ForbiddenError();
}

export const userService = {
  async listAll(actingUser: ActingUser) {
    assertAdmin(actingUser);
    return prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { posts: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  async updateRole(
    actingUser: ActingUser,
    targetUserId: number,
    input: unknown,
  ) {
    assertAdmin(actingUser);
    const { role } = roleUpdateSchema.parse(input);

    if (targetUserId === actingUser.id) {
      throw new ForbiddenError("Cannot change your own role");
    }

    const target = await prisma.user.findUnique({
      where: { id: targetUserId },
    });
    if (!target) throw new NotFoundError("User not found");

    return prisma.user.update({
      where: { id: targetUserId },
      data: { role },
      select: { id: true, username: true, email: true, role: true },
    });
  },
};
