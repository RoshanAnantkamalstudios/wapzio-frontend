import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

// AI Assistant (MCP) approvals inbox. Mirrors wapzio-backend routes/mcp.routes.js
// (/api/mcp/approvals). Session (JWT) auth only — an API key can never approve.
const BASE = `${PUBLIC_API_URL}/mcp/approvals`;

const authHeaders = async () => {
  const session = await getServerSession(authoption);
  const token = session?.accessToken as string | undefined;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export async function GET(request: NextRequest) {
  try {
    const query = new URL(request.url).searchParams.toString();
    const response = await fetch(`${BASE}${query ? `?${query}` : ""}`, { headers: await authHeaders(), cache: "no-store" });
    return passThroughJson(response, "GET /developer/mcp-approvals");
  } catch (error) {
    return unreachable("GET /developer/mcp-approvals", error);
  }
}
