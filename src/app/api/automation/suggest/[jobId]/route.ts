import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

// Poll target for a Build with AI run. The POST that starts one returns a job
// id immediately, so neither request is anywhere near Cloudflare's 100-second
// limit — which is what a whole generation used to run into.
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ jobId: string }> },
) {
  try {
    const { jobId } = await context.params;
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    if (!token) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const response = await fetch(`${PUBLIC_API_URL}/automation/suggest/${jobId}`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error reading automation suggestion:", error);
    return NextResponse.json(
      { success: false, message: "Failed to read the generated flow" },
      { status: 500 },
    );
  }
}
