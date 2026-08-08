import { getServerSession } from "next-auth";
import { NextRequest } from "next/server";
import { authoption } from "../../auth/[...nextauth]/authOption";
import { passThroughJson, unreachable } from "../../_lib/upstream";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string;
    const workspaceId = request.headers.get("x-workspace-id");

    const response = await fetch(`${BACKEND_API_URL}/spend/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
      },
    });

    return passThroughJson(response, "POST /api/spend/refresh");
  } catch (error) {
    return unreachable("POST /api/spend/refresh", error);
  }
}
