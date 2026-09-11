/* eslint-disable @typescript-eslint/no-explicit-any */
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";

import { authoption } from "../../auth/[...nextauth]/authOption";
import { passThroughJson, unreachable } from "../../_lib/upstream";

/**
 * nginx has no `location /api`, so every backend endpoint needs a mirrored
 * handler here or the browser gets a Next 404 HTML page and never reaches
 * Express.
 */
const forwardHeaders = async (request: Request, withBody: boolean) => {
  const session = await getServerSession(authoption);
  const token = session?.accessToken as string | undefined;
  const workspaceId = request.headers.get("x-workspace-id");

  return {
    ...(withBody ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
  };
};

export async function GET(request: Request) {
  try {
    const search = new URL(request.url).search;

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/stores${search}`, {
      method: "GET",
      headers: await forwardHeaders(request, false),
    });

    return passThroughJson(response, "GET /api/ecommerce/stores");
  } catch (error) {
    return unreachable("GET /api/ecommerce/stores", error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/stores`, {
      method: "POST",
      headers: await forwardHeaders(request, true),
      body: JSON.stringify(body),
    });

    return passThroughJson(response, "POST /api/ecommerce/stores");
  } catch (error) {
    return unreachable("POST /api/ecommerce/stores", error);
  }
}
