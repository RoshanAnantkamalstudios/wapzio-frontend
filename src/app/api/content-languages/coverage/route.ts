import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";

/**
 * How complete each enabled language is across the tenant's flows. Optionally
 * narrowed to one flow with ?flow_id=, which keeps the route table flat rather
 * than adding a dynamic segment for a single filter.
 */

const LABEL = "GET /api/content-languages/coverage";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const flowId = request.nextUrl.searchParams.get("flow_id");
    const upstream = flowId
      ? `${PUBLIC_API_URL}/content-languages/coverage/${encodeURIComponent(flowId)}`
      : `${PUBLIC_API_URL}/content-languages/coverage`;

    const response = await fetch(upstream, {
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      cache: "no-store",
    });

    return await passThroughJson(response, LABEL);
  } catch (error) {
    return unreachable(LABEL, error);
  }
}
