/* eslint-disable @typescript-eslint/no-explicit-any */
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { NextRequest } from "next/server";

import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

const headers = async (request: NextRequest, withBody: boolean) => {
  const session = await getServerSession(authoption);
  const token = session?.accessToken as string | undefined;
  const workspaceId = request.headers.get("x-workspace-id");

  return {
    ...(withBody ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
  };
};

export async function GET(request: NextRequest, context: { params: Promise<{ storeId: string }> }) {
  try {
    const { storeId } = await context.params;

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/recovery/${storeId}`, {
      method: "GET",
      headers: await headers(request, false),
    });

    return passThroughJson(response, "GET /api/ecommerce/recovery/[storeId]");
  } catch (error) {
    return unreachable("GET /api/ecommerce/recovery/[storeId]", error);
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ storeId: string }> }) {
  try {
    const { storeId } = await context.params;
    const body = await request.json();

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/recovery/${storeId}`, {
      method: "PUT",
      headers: await headers(request, true),
      body: JSON.stringify(body),
    });

    return passThroughJson(response, "PUT /api/ecommerce/recovery/[storeId]");
  } catch (error) {
    return unreachable("PUT /api/ecommerce/recovery/[storeId]", error);
  }
}
