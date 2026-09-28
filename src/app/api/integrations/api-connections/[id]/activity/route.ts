import { NextRequest } from "next/server";
import { forward } from "../../../_lib/forward";

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return forward("GET /integrations/api-connections/[id]/activity", `/api-connections/${encodeURIComponent(id)}/activity`);
}
