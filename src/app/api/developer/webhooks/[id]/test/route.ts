/* eslint-disable @typescript-eslint/no-explicit-any */
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    // The test button may fire with no body at all; the backend picks the webhook's
    // first subscribed event in that case.
    const body = await request.json().catch(() => ({}));

    const response = await fetch(`${PUBLIC_API_URL}/external-webhooks/${id}/test`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });

    return passThroughJson(response, "POST /developer/webhooks/[id]/test");
  } catch (error) {
    return unreachable("POST /developer/webhooks/[id]/test", error);
  }
}
