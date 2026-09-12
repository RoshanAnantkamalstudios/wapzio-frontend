import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";

import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

/**
 * CSV passthrough.
 *
 * Deliberately not `passThroughJson` on success: the body is a spreadsheet,
 * and parsing it as JSON would turn every export into a 502. Bytes and the
 * download headers go through untouched; only an error — which the API sends
 * as JSON — takes the JSON path.
 */
export async function GET(request: Request) {
  const label = "GET /api/ecommerce/reports/export";

  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const workspaceId = request.headers.get("x-workspace-id");
    const search = new URL(request.url).search;

    const response = await fetch(`${PUBLIC_API_URL}/ecommerce/reports/export${search}`, {
      method: "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
      },
    });

    if (!response.ok) return passThroughJson(response, label);

    const body = await response.arrayBuffer();

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": response.headers.get("content-type") || "text/csv; charset=utf-8",
        "Content-Disposition":
          response.headers.get("content-disposition") || 'attachment; filename="cart-recovery.csv"',
      },
    });
  } catch (error) {
    return unreachable(label, error);
  }
}
