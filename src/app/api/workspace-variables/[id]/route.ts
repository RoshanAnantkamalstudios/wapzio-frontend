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
    ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
  };
};

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const label = "PUT /api/workspace-variables/[id]";
  try {
    const { id } = await context.params;
    const body = await request.json();

    const response = await fetch(`${PUBLIC_API_URL}/workspace-variables/${id}`, {
      method: "PUT",
      headers: await buildHeaders(request),
      body: JSON.stringify(body),
    });

    return await passThroughJson(response, label);
  } catch (error) {
    return unreachable(label, error);
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const label = "DELETE /api/workspace-variables/[id]";
  try {
    const { id } = await context.params;

    const response = await fetch(`${PUBLIC_API_URL}/workspace-variables/${id}`, {
      method: "DELETE",
      headers: await buildHeaders(request),
    });

    return await passThroughJson(response, label);
  } catch (error) {
    return unreachable(label, error);
  }
}
