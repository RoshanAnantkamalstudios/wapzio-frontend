/* eslint-disable @typescript-eslint/no-explicit-any */
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";

import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const workspaceId = request.headers.get("x-workspace-id");
    const search = new URL(request.url).search;

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/carts/summary${search}`, {
      method: "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
      },
    });

    return passThroughJson(response, "GET /api/ecommerce/carts/summary");
  } catch (error) {
    return unreachable("GET /api/ecommerce/carts/summary", error);
  }
}
