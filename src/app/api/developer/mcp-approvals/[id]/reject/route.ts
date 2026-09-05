import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

const BASE = `${PUBLIC_API_URL}/mcp/approvals`;

const authHeaders = async () => {
  const session = await getServerSession(authoption);
  const token = session?.accessToken as string | undefined;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const response = await fetch(`${BASE}/${encodeURIComponent(id)}/reject`, {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({ reason: body?.reason ?? null }),
    });
    return passThroughJson(response, "POST /developer/mcp-approvals/:id/reject");
  } catch (error) {
    return unreachable("POST /developer/mcp-approvals/:id/reject", error);
  }
}
