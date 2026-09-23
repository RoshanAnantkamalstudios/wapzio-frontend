import { NextRequest, NextResponse } from "next/server";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * Public read of a private plan's invitation link.
 * No session: this answers before the client has an account.
 */
export async function GET(request: NextRequest, context: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await context.params;

    const response = await fetch(`${BACKEND_API_URL}/plan-link/${encodeURIComponent(token)}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Plan link API error:", error);
    return NextResponse.json({ success: false, message: "Could not read this invitation link." }, { status: 500 });
  }
}
