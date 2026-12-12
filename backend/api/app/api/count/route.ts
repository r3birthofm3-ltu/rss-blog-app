import { NextResponse } from "next/server";
import { cors } from "@/app/api/lib/cors";
import { prisma } from "@/app/api/lib/prisma";
import { handleApiError } from "@/app/api/lib/errors";

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export async function GET() {
  try {
    const totalRequests = await prisma.requestLog.count();

    const last24h = await prisma.requestLog.count({
      where: { createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
    });

    return cors(
      NextResponse.json({
        requestCount: totalRequests,
        requestCountLast24h: last24h,
      }),
    );
  } catch (error) {
    return handleApiError(error, "Count endpoint failed");
  }
}
