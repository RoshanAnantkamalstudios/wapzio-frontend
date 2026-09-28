import { NextRequest } from "next/server";
import { forward } from "../../../../_lib/forward";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string; key: string }> }) {
  const { id, key } = await context.params;
  const body = await request.json().catch(() => ({}));
  return forward(
    "PATCH /integrations/connections/[id]/recipes/[key]",
    `/connections/${encodeURIComponent(id)}/recipes/${encodeURIComponent(key)}`,
    { method: "PATCH", body },
  );
}
