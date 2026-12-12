import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/app/api/lib/prisma";

export async function authMiddleware(req: NextRequest) {
  try {
    const token = req.cookies.get("auth_token")?.value;
    if (!token) return null;

    const decoded = jwt.verify(token, process.env.JWT_SECRET!);

    if (
      typeof decoded === "string" ||
      !decoded ||
      typeof decoded !== "object" ||
      !("id" in decoded)
    ) {
      return null;
    }

    const jwtPayload = decoded as jwt.JwtPayload & { id: string | number };

    const user = await prisma.user.findUnique({
      where: { id: jwtPayload.id as any },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        lastViewedFeedId: true,
      },
    });

    return user || null;
  } catch (err) {
    console.error("Auth error:", err);
    return null;
  }
}
