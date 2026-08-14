/* eslint-disable @typescript-eslint/no-explicit-any */
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const query = new URL(request.url).searchParams.toString();

    const response = await fetch(
      `${PUBLIC_API_URL}/external-webhooks/${id}/deliveries${query ? `?${query}` : ""}`,
      {
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
    );

    return passThroughJson(response, "GET /developer/webhooks/[id]/deliveries");
  } catch (error) {
    return unreachable("GET /developer/webhooks/[id]/deliveries", error);
  }
}
