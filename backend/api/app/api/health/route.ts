import { NextResponse } from "next/server";
import { cors } from "@/app/api/lib/cors";
import { prisma } from "@/app/api/lib/prisma";

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export async function GET() {
  try {
    // Confirm the DB connection is actually alive, not just the server process
    await prisma.$queryRaw`SELECT 1`;

    return cors(
      NextResponse.json({
        status: "ok",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
      }),
    );
  } catch (error) {
    console.error("Health check failed:", error);
    return cors(
      NextResponse.json(
        { status: "error", message: "Database unreachable" },
        { status: 503 },
      ),
    );
  }
}
