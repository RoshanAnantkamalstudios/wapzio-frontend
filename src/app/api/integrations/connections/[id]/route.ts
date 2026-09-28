import { NextRequest } from "next/server";
import { forward } from "../../_lib/forward";

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return forward("DELETE /integrations/connections/[id]", `/connections/${encodeURIComponent(id)}`, { method: "DELETE" });
}
