import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/app/api/lib/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cors } from "@/app/api/lib/cors";
import { loginSchema } from "@/app/api/lib/valildation";
import { handleApiError } from "@/app/api/lib/errors";
import { setAuthCookie } from "@/app/api/lib/cookies";
import { withRequestLog } from "@/app/api/lib/requestLogger";

export async function OPTIONS() {
  return cors(new NextResponse(null, { status: 204 }));
}

export const POST = withRequestLog(async (request: NextRequest) => {
  try {
    const body = await request.json();
    const { username, email, password } = loginSchema.parse(body);

    const searchConditions = [];
    if (email) searchConditions.push({ email });
    if (username) searchConditions.push({ username });

    const user = await prisma.user.findFirst({
      where: { OR: searchConditions },
    });

    if (!user) {
      return cors(
        NextResponse.json({ message: "Invalid credentials" }, { status: 401 }),
      );
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return cors(
        NextResponse.json({ message: "Invalid credentials" }, { status: 401 }),
      );
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: "1H" },
    );

    const response = NextResponse.json({
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });

    setAuthCookie(response, token);
    return cors(response);
  } catch (error) {
    return handleApiError(error, "Login error");
  }
});
