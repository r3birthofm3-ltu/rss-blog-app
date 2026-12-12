import { NextRequest, NextResponse } from "next/server";
import { cors } from "@/app/api/lib/cors";
import { authMiddleware } from "@/app/middleware/auth";
import { postService } from "@/app/api/services/post.services";
import { handleApiError } from "@/app/api/lib/errors";
import { withRequestLog } from "@/app/api/lib/requestLogger";

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export const GET = withRequestLog(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    try {
      const { id } = await params;
      const post = await postService.getById(Number(id));
      return cors(NextResponse.json({ post }));
    } catch (error) {
      return handleApiError(error, "Get post error");
    }
  },
);

export const PUT = withRequestLog(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const user = await authMiddleware(req);
    if (!user) {
      return cors(
        NextResponse.json({ message: "Not authenticated" }, { status: 401 }),
      );
    }

    try {
      const { id } = await params;
      const body = await req.json();
      const post = await postService.update(Number(id), user, body);
      return cors(NextResponse.json({ post }));
    } catch (error) {
      return handleApiError(error, "Update post error");
    }
  },
);

export const DELETE = withRequestLog(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const user = await authMiddleware(req);
    if (!user) {
      return cors(
        NextResponse.json({ message: "Not authenticated" }, { status: 401 }),
      );
    }

    try {
      const { id } = await params;
      await postService.remove(Number(id), user);
      return cors(NextResponse.json({ message: "Deleted" }));
    } catch (error) {
      return handleApiError(error, "Delete post error");
    }
  },
);
