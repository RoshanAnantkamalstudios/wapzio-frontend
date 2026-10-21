import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

/**
 * Build with AI for a broadcast. Plans a campaign and returns it in the
 * wizard's shape — it creates nothing and sends nothing.
 *
 * The backend's own error body is passed through untouched, including
 * code NO_AI_MODEL, which the dialog uses to point at AI settings.
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const body = await request.json().catch(() => ({}));

    const response = await fetch(`${PUBLIC_API_URL}/campaigns/ai/plan`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(request.headers.get("x-workspace-id")
          ? { "x-workspace-id": request.headers.get("x-workspace-id") as string }
          : {}),
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error planning campaign with AI:", error);
    return NextResponse.json(
      { success: false, error: "Failed to plan the campaign" },
      { status: 500 }
    );
  }
}
