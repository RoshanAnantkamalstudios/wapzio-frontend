import { NextRequest } from "next/server";
import { forward } from "../../../../../_lib/forward";

export async function POST(_request: NextRequest, context: { params: Promise<{ id: string; key: string }> }) {
  const { id, key } = await context.params;
  return forward(
    "POST /integrations/connections/[id]/recipes/[key]/test",
    `/connections/${encodeURIComponent(id)}/recipes/${encodeURIComponent(key)}/test`,
    { method: "POST" },
  );
}
