import { NextRequest } from "next/server";
import { forward } from "./_lib/forward";

export async function GET(request: NextRequest) {
  return forward("GET /integrations", "", { search: request.nextUrl.searchParams.toString() });
}
