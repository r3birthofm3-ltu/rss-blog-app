import { NextResponse } from "next/server";
import { cors } from "@/app/api/lib/cors";
import { prisma } from "@/app/api/lib/prisma";

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export async function GET() {
  try {
    const [userCount, postCount] = await Promise.all([
      prisma.user.count(),
      prisma.post.count(),
    ]);

    return cors(NextResponse.json({ userCount, postCount }));
  } catch (error) {
    console.error("Stats endpoint failed:", error);
    return cors(
      NextResponse.json({ message: "Server error" }, { status: 500 }),
    );
  }
}
