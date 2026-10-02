import { NextRequest, NextResponse } from "next/server";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

// Without this forwarder the path falls through to api/auth/[...nextauth],
// which rejects "consent-requirements" as an unknown action with a 400.
export async function GET(request: NextRequest) {
  try {
    // Forward the partner join token, if any, so the notice can name the partner.
    // Only that one parameter is passed on, so this stays a narrow forwarder.
    const joinToken = request.nextUrl.searchParams.get("join_token");
    const query = joinToken ? `?join_token=${encodeURIComponent(joinToken)}` : "";

    const response = await fetch(`${BACKEND_API_URL}/auth/consent-requirements${query}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { message: data.message || "Failed to load consent requirements" },
        { status: response.status }
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error: unknown) {
    console.error("Consent requirements API error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
