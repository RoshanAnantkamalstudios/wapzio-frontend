import { PUBLIC_API_URL } from "@/src/constants";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const forwarded = request.headers.get("x-forwarded-for");
    const userAgent = request.headers.get("user-agent");

    // The IP and user agent are stored on the signing record as evidence of
    // where the request came from, so they are forwarded rather than left to
    // resolve to this server.
    const response = await fetch(`${PUBLIC_API_URL}/esign/start`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(forwarded && { "x-forwarded-for": forwarded }),
        ...(userAgent && { "user-agent": userAgent }),
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { success: false, message: "Could not reach the signing service.", details: message },
      { status: 502 }
    );
  }
}
