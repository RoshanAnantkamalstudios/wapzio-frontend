/* eslint-disable @typescript-eslint/no-explicit-any */
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { NextRequest } from "next/server";

import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

const forwardHeaders = async (request: NextRequest, withBody: boolean) => {
  const session = await getServerSession(authoption);
  const token = session?.accessToken as string | undefined;
  const workspaceId = request.headers.get("x-workspace-id");

  return {
    ...(withBody ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
  };
};

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/stores/${id}`, {
      method: "GET",
      headers: await forwardHeaders(request, false),
    });

    return passThroughJson(response, "GET /api/ecommerce/stores/[id]");
  } catch (error) {
    return unreachable("GET /api/ecommerce/stores/[id]", error);
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/stores/${id}`, {
      method: "PUT",
      headers: await forwardHeaders(request, true),
      body: JSON.stringify(body),
    });

    return passThroughJson(response, "PUT /api/ecommerce/stores/[id]");
  } catch (error) {
    return unreachable("PUT /api/ecommerce/stores/[id]", error);
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/stores/${id}`, {
      method: "DELETE",
      headers: await forwardHeaders(request, false),
    });

    return passThroughJson(response, "DELETE /api/ecommerce/stores/[id]");
  } catch (error) {
    return unreachable("DELETE /api/ecommerce/stores/[id]", error);
  }
}
