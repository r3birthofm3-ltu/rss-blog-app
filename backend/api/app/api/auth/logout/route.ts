import { NextResponse } from "next/server";
import { cors } from "@/app/api/lib/cors";
import { clearAuthCookie } from "@/app/api/lib/cookies";
import { handleApiError } from "@/app/api/lib/errors";
import { withRequestLog } from "@/app/api/lib/requestLogger";

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export const POST = withRequestLog(async () => {
  try {
    const response = NextResponse.json({ message: "Logout successful" });
    clearAuthCookie(response);
    return cors(response);
  } catch (error) {
    return handleApiError(error, "Logout error");
  }
});
