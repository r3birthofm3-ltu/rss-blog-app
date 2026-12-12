import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/api/lib/prisma";
import bcrypt from "bcryptjs";
import { cors } from "@/app/api/lib/cors";
import { registerSchema } from "@/app/api/lib/valildation";
import { handleApiError } from "@/app/api/lib/errors";
import { withRequestLog } from "@/app/api/lib/requestLogger";

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export const POST = withRequestLog(async (request: NextRequest) => {
  try {
    const body = await request.json();
    const { username, email, password, role } = registerSchema.parse(body);

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });

    if (existingUser) {
      const field = existingUser.email === email ? "Email" : "Username";
      return cors(
        NextResponse.json(
          { message: `${field} already in use` },
          { status: 409 },
        ),
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { username, email, password: hashedPassword, role: role ?? "USER" },
    });

    return cors(
      NextResponse.json(
        {
          message: "User created successfully",
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
          },
        },
        { status: 201 },
      ),
    );
  } catch (error) {
    return handleApiError(error, "Register error");
  }
});
