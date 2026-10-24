import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

const LABEL = "POST /api/ai/agent";

/**
 * The flow-building agent.
 *
 * Streams when the body asks for it, which needs the upstream body piped
 * straight through rather than read as JSON — reading it would buffer the whole
 * build and defeat the point. A non-streaming call goes through the ordinary
 * JSON passthrough so an error keeps its code.
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const workspaceId = request.headers.get("x-workspace-id");
    const body = await request.json();

    const response = await fetch(`${PUBLIC_API_URL}/ai/agent`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
      },
      body: JSON.stringify(body),
    });

    const isStream = response.headers
      .get("content-type")
      ?.includes("text/event-stream");

    if (isStream && response.body) {
      return new NextResponse(response.body, {
        status: response.status,
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        },
      });
    }

    return await passThroughJson(response, LABEL);
  } catch (error) {
    return unreachable(LABEL, error);
  }
}
