import { NextRequest, NextResponse } from "next/server";
import { cors } from "@/app/api/lib/cors";
import { authMiddleware } from "@/app/middleware/auth";
import { postService } from "@/app/api/services/post.services";
import { handleApiError } from "@/app/api/lib/errors";
import { withRequestLog } from "@/app/api/lib/requestLogger";

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export const GET = withRequestLog(async () => {
  try {
    const posts = await postService.listPublished();
    return cors(NextResponse.json({ posts }));
  } catch (error) {
    return handleApiError(error, "List posts error");
  }
});

export const POST = withRequestLog(async (req: NextRequest) => {
  const user = await authMiddleware(req);
  if (!user) {
    return cors(
      NextResponse.json({ message: "Not authenticated" }, { status: 401 }),
    );
  }

  try {
    const body = await req.json();
    const post = await postService.create(user.id, body);
    return cors(NextResponse.json({ post }, { status: 201 }));
  } catch (error) {
    return handleApiError(error, "Create post error");
  }
});
