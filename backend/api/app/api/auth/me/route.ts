import { NextRequest, NextResponse } from "next/server";
import { authMiddleware } from "@/app/middleware/auth";
import { cors } from "@/app/api/lib/cors";
import { withRequestLog } from "@/app/api/lib/requestLogger";

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export const GET = withRequestLog(async (req: NextRequest) => {
  const user = await authMiddleware(req);
  if (!user) {
    return cors(
      NextResponse.json({ error: "Not authenticated" }, { status: 401 }),
    );
  }
  return cors(NextResponse.json({ user }, { status: 200 }));
});
