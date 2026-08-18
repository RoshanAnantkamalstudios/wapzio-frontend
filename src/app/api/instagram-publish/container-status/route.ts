import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest, NextResponse } from "next/server";

// Polled by the browser every few seconds while Instagram encodes a reel.
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const queryString = request.nextUrl.searchParams.toString();

    const response = await fetch(`${PUBLIC_API_URL}/instagram-publish/container-status?${queryString}`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      // A stale status would keep the modal spinning after the encode finished.
      cache: "no-store",
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: unknown) {
    const details = error instanceof Error ? error.message : String(error);
    console.error("Error reading Instagram container status:", error);
    return NextResponse.json(
      { success: false, error: "Failed to read Instagram container status", details },
      { status: 500 }
    );
  }
}
