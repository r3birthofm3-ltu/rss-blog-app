import { NextRequest, NextResponse } from "next/server";
import { cors } from "@/app/api/lib/cors";
import { authMiddleware } from "@/app/middleware/auth";
import { userService } from "@/app/api/services/user.services";
import { handleApiError } from "@/app/api/lib/errors";
import { withRequestLog } from "@/app/api/lib/requestLogger";

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export const GET = withRequestLog(async (req: NextRequest) => {
  const user = await authMiddleware(req);
  if (!user) {
    return cors(
      NextResponse.json({ message: "Not authenticated" }, { status: 401 }),
    );
  }

  try {
    const users = await userService.listAll(user);
    return cors(NextResponse.json({ users }));
  } catch (error) {
    return handleApiError(error, "List users error");
  }
});
