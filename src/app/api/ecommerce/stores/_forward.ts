import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { NextRequest } from "next/server";

import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

/**
 * Forward a store action (`test`, `resync-webhooks`, `rotate-token`) to the API.
 *
 * All three are bodyless POSTs that differ only by path segment, so they share
 * one implementation rather than three near-identical copies of the session and
 * header plumbing.
 *
 * Not a route itself — Next only treats `route.ts` as an endpoint.
 */
export const forwardStoreAction = async (
  request: NextRequest,
  storeId: string,
  action: string,
) => {
  const label = `POST /api/ecommerce/stores/[id]/${action}`;

  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const workspaceId = request.headers.get("x-workspace-id");

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/stores/${storeId}/${action}`, {
      method: "POST",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
      },
    });

    return passThroughJson(response, label);
  } catch (error) {
    return unreachable(label, error);
  }
};

/**
 * Forward a store request that carries a method and, optionally, a JSON body —
 * `signing-secret` (GET) and `signature-requirement` (POST with a body) — which
 * `forwardStoreAction`'s bodyless POST cannot express.
 */
export const forwardStoreRequest = async (
  request: NextRequest,
  storeId: string,
  action: string,
  method: "GET" | "POST",
) => {
  const label = `${method} /api/ecommerce/stores/[id]/${action}`;

  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const workspaceId = request.headers.get("x-workspace-id");
    const body = method === "POST" ? await request.text() : undefined;

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/stores/${encodeURIComponent(storeId)}/${action}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
      },
      ...(body ? { body } : {}),
      // Never cache a response that can carry a secret.
      cache: "no-store",
    });

    return passThroughJson(response, label);
  } catch (error) {
    return unreachable(label, error);
  }
};
