import { NextResponse } from "next/server";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

// Without this forwarder the path falls through to api/auth/[...nextauth],
// which rejects "consent-requirements" as an unknown action with a 400.
export async function GET() {
  try {
    const response = await fetch(`${BACKEND_API_URL}/auth/consent-requirements`, {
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
