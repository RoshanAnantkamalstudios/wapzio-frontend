import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { NextRequest } from "next/server";

import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

export async function POST(request: NextRequest, context: { params: Promise<{ storeId: string }> }) {
  const label = "POST /api/ecommerce/order-messages/[storeId]/test-send";
  try {
    const { storeId } = await context.params;
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const body = await request.json();

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/order-messages/${storeId}/test-send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
    return passThroughJson(response, label);
  } catch (error) {
    return unreachable(label, error);
  }
}
