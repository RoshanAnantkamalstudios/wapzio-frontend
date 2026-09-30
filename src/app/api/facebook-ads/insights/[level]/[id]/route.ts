/* eslint-disable @typescript-eslint/no-explicit-any */
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth/next";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ level: string; id: string }> }
) {
  try {
    const { level, id } = await params;
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    // The dashboard's period selector travels as ?days=; without forwarding it
    // the backend always answered for 7 days whatever the user picked.
    const days = request.nextUrl.searchParams.get("days");
    const query = days ? `?days=${encodeURIComponent(days)}` : "";

    const response = await fetch(`${PUBLIC_API_URL}/facebook-ads/insights/${level}/${id}${query}`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(request.headers.get("x-workspace-id") ? { "x-workspace-id": request.headers.get("x-workspace-id") as string } : {}),
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: "Internal server error", error: error.message },
      { status: 500 }
    );
  }
}
