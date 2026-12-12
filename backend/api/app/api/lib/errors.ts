import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { cors } from "./cors";

export class NotFoundError extends Error {
  constructor(message = "Not found") {
    super(message);
    this.name = "NotFoundError";
  }
}

export class ForbiddenError extends Error {
  constructor(message = "Forbidden") {
    super(message);
    this.name = "ForbiddenError";
    throw new ForbiddenError("Cannot change your own role");
  }
}

export function handleApiError(error: unknown, context: string) {
  console.error(`${context}:`, error);

  if (error instanceof ZodError) {
    return cors(
      NextResponse.json(
        { message: "Validation failed", errors: error.flatten().fieldErrors },
        { status: 400 },
      ),
    );
  }

  if (error instanceof NotFoundError) {
    return cors(NextResponse.json({ message: error.message }, { status: 404 }));
  }

  if (error instanceof ForbiddenError) {
    return cors(NextResponse.json({ message: error.message }, { status: 403 }));
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      const target = (error.meta?.target as string[])?.join(", ") || "field";
      return cors(
        NextResponse.json(
          { message: `${target} already in use` },
          { status: 409 },
        ),
      );
    }
    if (error.code === "P2025") {
      return cors(
        NextResponse.json({ message: "Record not found" }, { status: 404 }),
      );
    }
  }

  // Deliberately generic for the client — real detail goes to server logs only
  return cors(NextResponse.json({ message: "Server error" }, { status: 500 }));
}
