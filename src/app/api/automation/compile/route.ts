import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";

const LABEL = "POST /api/automation/compile";

// Compiles a flow spec and returns what it would become. Writes nothing.
// Mirrors the backend route; without this handler the browser gets a Next 404.
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const workspaceId = request.headers.get("x-workspace-id");
    const body = await request.json();

    const response = await fetch(`${PUBLIC_API_URL}/automation/compile`, {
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
