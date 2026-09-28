import { NextRequest } from "next/server";
import { forward } from "../../_lib/forward";

export async function POST(request: NextRequest, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  const body = await request.json().catch(() => ({}));
  return forward("POST /integrations/[provider]/connect", `/${encodeURIComponent(provider)}/connect`, { method: "POST", body });
}
