import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

// AI Assistant OAuth consent screen. Mirrors wapzio-backend routes/oauth.routes.js
// (/api/oauth/consent). Session (JWT) auth only — this is the human half of the
// MCP OAuth flow; an API key can never reach it.
const BASE = `${PUBLIC_API_URL}/oauth/consent`;

const authHeaders = async () => {
  const session = await getServerSession(authoption);
  const token = session?.accessToken as string | undefined;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
};

export async function GET(request: NextRequest) {
  try {
    const query = new URL(request.url).searchParams.toString();
    const response = await fetch(`${BASE}${query ? `?${query}` : ""}`, { headers: await authHeaders(), cache: "no-store" });
    return passThroughJson(response, "GET /oauth/consent");
  } catch (error) {
    return unreachable("GET /oauth/consent", error);
  }
}
