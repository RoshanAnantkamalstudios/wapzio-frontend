import { NextRequest } from "next/server";
import { forward } from "../../_lib/forward";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));
  return forward("PATCH /integrations/api-connections/[id]", `/api-connections/${encodeURIComponent(id)}`, { method: "PATCH", body });
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return forward("DELETE /integrations/api-connections/[id]", `/api-connections/${encodeURIComponent(id)}`, { method: "DELETE" });
}
