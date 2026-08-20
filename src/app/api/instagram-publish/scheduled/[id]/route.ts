import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest, NextResponse } from "next/server";

// Cancels a post that has not gone out yet. The backend answers 409 for one the
// scheduler already claimed, which the caller shows as-is.
export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const { id } = await context.params;

    const response = await fetch(`${PUBLIC_API_URL}/instagram-publish/scheduled/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: unknown) {
    const details = error instanceof Error ? error.message : String(error);
    console.error("Error cancelling scheduled Instagram post:", error);
    return NextResponse.json(
      { success: false, error: "Failed to cancel this scheduled post", details },
      { status: 500 }
    );
  }
}
