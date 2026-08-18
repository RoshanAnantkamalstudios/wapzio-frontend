import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest, NextResponse } from "next/server";

// Instagram fetches and processes the image before the container can be published,
// so this call is slower than a normal proxy hop. Node's default fetch has no
// timeout, which is what we want here — the backend owns the deadline and gives up
// on its own rather than this route cutting a successful publish short.
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const body = await request.json();

    const response = await fetch(`${PUBLIC_API_URL}/instagram-publish/image`, {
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
    console.error("Error publishing Instagram image post:", error);
    return NextResponse.json(
      { success: false, error: "Failed to publish Instagram post", details },
      { status: 500 }
    );
  }
}
