import { prisma } from "@/app/api/lib/prisma";
import { postCreateSchema, postUpdateSchema } from "@/app/api/lib/valildation";
import { NotFoundError, ForbiddenError } from "@/app/api/lib/errors";

type ActingUser = { id: number; role: string };

export const postService = {
  async listPublished() {
    return prisma.post.findMany({
      where: { published: true },
      include: { author: { select: { username: true } } },
      orderBy: { createdAt: "desc" },
    });
  },

  async getById(id: number) {
    const post = await prisma.post.findUnique({
      where: { id },
      include: { author: { select: { username: true } } },
    });
    if (!post) throw new NotFoundError("Post not found");
    return post;
  },

  async create(authorId: number, input: unknown) {
    const data = postCreateSchema.parse(input);
    return prisma.post.create({ data: { ...data, authorId } });
  },

  async update(id: number, actingUser: ActingUser, input: unknown) {
    const data = postUpdateSchema.parse(input);

    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Post not found");

    const isOwner = existing.authorId === actingUser.id;
    const isAdmin = actingUser.role === "ADMIN";
    if (!isOwner && !isAdmin) throw new ForbiddenError();

    return prisma.post.update({ where: { id }, data });
  },

  async remove(id: number, actingUser: ActingUser) {
    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) throw new NotFoundError("Post not found");

    const isOwner = existing.authorId === actingUser.id;
    const isAdmin = actingUser.role === "ADMIN";
    if (!isOwner && !isAdmin) throw new ForbiddenError();

    return prisma.post.delete({ where: { id } });
  },
};
