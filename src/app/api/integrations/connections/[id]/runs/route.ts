import { NextRequest } from "next/server";
import { forward } from "../../../_lib/forward";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return forward("GET /integrations/connections/[id]/runs", `/connections/${encodeURIComponent(id)}/runs`, {
    search: request.nextUrl.searchParams.toString(),
  });
}
