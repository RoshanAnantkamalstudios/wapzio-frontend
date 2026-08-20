import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";

const buildHeaders = async (request: NextRequest) => {
  const session = await getServerSession(authoption);
  const token = session?.accessToken as string | undefined;
  const workspaceId = request.headers.get("x-workspace-id");

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    // Variables are scoped per workspace, so this header decides which set the
    // request is talking about.
    ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
  };
};

export async function GET(request: NextRequest) {
  const label = "GET /api/workspace-variables";
  try {
    const queryString = request.nextUrl.searchParams.toString();
    const response = await fetch(
      `${PUBLIC_API_URL}/workspace-variables${queryString ? `?${queryString}` : ""}`,
      { headers: await buildHeaders(request) },
    );
    return await passThroughJson(response, label);
  } catch (error) {
    return unreachable(label, error);
  }
}

export async function POST(request: NextRequest) {
  const label = "POST /api/workspace-variables";
  try {
    const body = await request.json();
    const response = await fetch(`${PUBLIC_API_URL}/workspace-variables`, {
      method: "POST",
      headers: await buildHeaders(request),
      body: JSON.stringify(body),
    });
    return await passThroughJson(response, label);
  } catch (error) {
    return unreachable(label, error);
  }
}
