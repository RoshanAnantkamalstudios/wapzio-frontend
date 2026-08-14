/* eslint-disable @typescript-eslint/no-explicit-any */
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

const authHeaders = async () => {
  const session = await getServerSession(authoption);
  const token = session?.accessToken as string | undefined;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const response = await fetch(`${PUBLIC_API_URL}/external-webhooks/${id}`, { headers: await authHeaders() });
    return passThroughJson(response, "GET /developer/webhooks/[id]");
  } catch (error) {
    return unreachable("GET /developer/webhooks/[id]", error);
  }
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const response = await fetch(`${PUBLIC_API_URL}/external-webhooks/${id}`, {
      method: "PUT",
      headers: await authHeaders(),
      body: JSON.stringify(body),
    });
    return passThroughJson(response, "PUT /developer/webhooks/[id]");
  } catch (error) {
    return unreachable("PUT /developer/webhooks/[id]", error);
  }
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const response = await fetch(`${PUBLIC_API_URL}/external-webhooks/${id}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
    return passThroughJson(response, "DELETE /developer/webhooks/[id]");
  } catch (error) {
    return unreachable("DELETE /developer/webhooks/[id]", error);
  }
}
