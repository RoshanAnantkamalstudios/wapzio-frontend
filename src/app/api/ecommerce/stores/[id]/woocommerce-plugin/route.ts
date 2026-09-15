import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { NextRequest } from "next/server";

import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

/**
 * Zip passthrough for the Wapzio Connect plugin.
 *
 * Same shape as the CSV export: the body is bytes, so only an error — which the
 * API sends as JSON — takes the JSON path.
 */
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const label = `GET /api/ecommerce/stores/${id}/woocommerce-plugin`;

  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const workspaceId = request.headers.get("x-workspace-id");

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/stores/${encodeURIComponent(id)}/woocommerce-plugin`, {
      method: "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
      },
      cache: "no-store",
    });

    if (!response.ok) return passThroughJson(response, label);

    const body = await response.arrayBuffer();

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition":
          response.headers.get("content-disposition") || 'attachment; filename="wapzio-connect.zip"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return unreachable(label, error);
  }
}
