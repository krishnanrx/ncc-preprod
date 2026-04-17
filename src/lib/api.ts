/** Wraps an API handler with try/catch and returns a standard error response */
import { NextResponse } from "next/server";

export function withErrorHandler(handler: (...args: unknown[]) => Promise<NextResponse>) {
  return async (...args: unknown[]) => {
    try {
      return await handler(...args);
    } catch (err) {
      console.error("[API Error]", err);
      const message = err instanceof Error ? err.message : "Internal server error";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  };
}
