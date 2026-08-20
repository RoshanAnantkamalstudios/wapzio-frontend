import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";

const LABEL = "POST /api/automation/dynamic-list/preview";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const body = await request.json();

    // The preview resolves {{ws.*}} placeholders, so the workspace the builder is
    // open in has to travel with the request or the test runs against the wrong
    // (or no) credentials.
    const workspaceId = request.headers.get("x-workspace-id");

    const response = await fetch(`${PUBLIC_API_URL}/automation/dynamic-list/preview`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
      },
      body: JSON.stringify(body),
    });

    return await passThroughJson(response, LABEL);
  } catch (error) {
    return unreachable(LABEL, error);
  }
}
