import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { prisma } from "./prisma";

export const CLIENT_COOKIE = "client_id";

export async function resolveClientId(
  req: NextRequest,
  res: NextResponse,
): Promise<string> {
  let clientId = req.cookies.get(CLIENT_COOKIE)?.value;

  if (!clientId) {
    clientId = randomUUID();
    res.cookies.set(CLIENT_COOKIE, clientId, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  await prisma.client.upsert({
    where: { id: clientId },
    update: {},
    create: { id: clientId },
  });

  return clientId;
}
