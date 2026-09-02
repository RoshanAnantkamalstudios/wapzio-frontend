import { PUBLIC_API_URL } from "@/src/constants";
import { NextRequest, NextResponse } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

/**
 * Public intake — unauthenticated by design, rate limited upstream.
 *
 * The client IP is forwarded so the backend limiter keys on the real submitter
 * rather than on this server, which would otherwise look like a single caller
 * flooding the register.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const forwarded = request.headers.get("x-forwarded-for");

    const response = await fetch(`${PUBLIC_API_URL}/compliance/privacy-requests`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(forwarded && { "x-forwarded-for": forwarded }),
      },
      body: JSON.stringify(body),
    });

    return passThroughJson(response, "Privacy request");
  } catch (error) {
    return unreachable("Privacy request submit", error);
  }
}

export function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
