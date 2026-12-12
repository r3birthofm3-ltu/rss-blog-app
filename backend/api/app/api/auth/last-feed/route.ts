import { NextRequest, NextResponse } from "next/server";
import { cors } from "@/app/api/lib/cors";
import { prisma } from "@/app/api/lib/prisma";
import { authMiddleware } from "@/app/middleware/auth";
import { lastViewedFeedSchema } from "@/app/api/lib/valildation";
import { handleApiError } from "@/app/api/lib/errors";

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export async function PUT(req: NextRequest) {
  const user = await authMiddleware(req);
  if (!user) {
    return cors(
      NextResponse.json({ message: "Not authenticated" }, { status: 401 }),
    );
  }

  try {
    const body = await req.json();
    const { feedId } = lastViewedFeedSchema.parse(body);

    await prisma.user.update({
      where: { id: user.id },
      data: { lastViewedFeedId: feedId },
    });

    return cors(NextResponse.json({ message: "Saved" }));
  } catch (error) {
    return handleApiError(error, "Save last viewed feed error");
  }
}
