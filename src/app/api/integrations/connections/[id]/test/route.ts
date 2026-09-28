import { NextRequest } from "next/server";
import { forward } from "../../../_lib/forward";

export async function POST(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return forward("POST /integrations/connections/[id]/test", `/connections/${encodeURIComponent(id)}/test`, { method: "POST" });
}
