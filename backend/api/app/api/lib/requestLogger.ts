import { NextRequest, NextResponse } from "next/server";
import { prisma } from "./prisma";

type Handler = (req: NextRequest, ...args: any[]) => Promise<NextResponse>;

export function withRequestLog(handler: Handler): Handler {
  return async (req: NextRequest, ...args: any[]) => {
    const response = await handler(req, ...args);

    // Fire-and-forget — don't make every request slower waiting on a log write
    prisma.requestLog
      .create({
        data: {
          method: req.method,
          path: new URL(req.url).pathname,
          statusCode: response.status,
        },
      })
      .catch((err) => console.error("Request log failed:", err));

    return response;
  };
}
