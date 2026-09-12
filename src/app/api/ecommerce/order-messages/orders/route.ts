import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";

import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

// A static segment: Next resolves "orders" here before the [storeId] route.
export async function GET(request: Request) {
  const label = "GET /api/ecommerce/order-messages/orders";
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const workspaceId = request.headers.get("x-workspace-id");
    const search = new URL(request.url).search;

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/order-messages/orders${search}`, {
      method: "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
      },
    });
    return passThroughJson(response, label);
  } catch (error) {
    return unreachable(label, error);
  }
}
