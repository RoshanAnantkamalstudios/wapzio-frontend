/* eslint-disable @typescript-eslint/no-explicit-any */
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

// nginx has no `location /api` for the browser, so every backend route needs a mirrored
// handler here or the request 404s inside Next before it ever reaches Express.
const BASE = `${PUBLIC_API_URL}/external-webhooks`;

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
    const response = await fetch(`${BASE}${query ? `?${query}` : ""}`, { headers: await authHeaders() });
    return passThroughJson(response, "GET /developer/webhooks");
  } catch (error) {
    return unreachable("GET /developer/webhooks", error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await fetch(BASE, {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify(body),
    });
    return passThroughJson(response, "POST /developer/webhooks");
  } catch (error) {
    return unreachable("POST /developer/webhooks", error);
  }
}
