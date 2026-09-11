/* eslint-disable @typescript-eslint/no-explicit-any */
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { NextRequest } from "next/server";

import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

const headers = async (request: NextRequest) => {
  const session = await getServerSession(authoption);
  const token = session?.accessToken as string | undefined;
  const workspaceId = request.headers.get("x-workspace-id");

  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
  };
};

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/carts/${id}`, {
      method: "GET",
      headers: await headers(request),
    });

    return passThroughJson(response, "GET /api/ecommerce/carts/[id]");
  } catch (error) {
    return unreachable("GET /api/ecommerce/carts/[id]", error);
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/carts/${id}`, {
      method: "DELETE",
      headers: await headers(request),
    });

    return passThroughJson(response, "DELETE /api/ecommerce/carts/[id]");
  } catch (error) {
    return unreachable("DELETE /api/ecommerce/carts/[id]", error);
  }
}
