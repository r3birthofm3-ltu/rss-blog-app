import { NextRequest, NextResponse } from "next/server";
import { cors } from "@/app/api/lib/cors";
import { authMiddleware } from "@/app/middleware/auth";
import { userService } from "@/app/api/services/user.services";
import { handleApiError } from "@/app/api/lib/errors";
import { withRequestLog } from "@/app/api/lib/requestLogger";

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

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
      const updated = await userService.updateRole(user, Number(id), body);
      return cors(NextResponse.json({ user: updated }));
    } catch (error) {
      return handleApiError(error, "Update user role error");
    }
  },
);
