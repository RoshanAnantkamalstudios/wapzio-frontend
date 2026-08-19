import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest, NextResponse } from "next/server";

// Creates the story container. Photo stories are ready almost immediately, video
// stories are re-encoded, so the browser polls before publishing either way.
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const body = await request.json();

    const response = await fetch(`${PUBLIC_API_URL}/instagram-publish/story`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: unknown) {
    const details = error instanceof Error ? error.message : String(error);
    console.error("Error starting Instagram story publish:", error);
    return NextResponse.json(
      { success: false, error: "Failed to start Instagram story publish", details },
      { status: 500 }
    );
  }
}
