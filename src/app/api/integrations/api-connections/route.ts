import { NextRequest } from "next/server";
import { forward } from "../_lib/forward";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  return forward("POST /integrations/api-connections", "/api-connections", { method: "POST", body });
}
