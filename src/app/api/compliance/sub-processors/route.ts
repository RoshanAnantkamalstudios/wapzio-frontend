import { PUBLIC_API_URL } from "@/src/constants";
import { NextRequest } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

/**
 * Public — deliberately unauthenticated.
 *
 * The people who need this endpoint (a recipient who never consented, a data
 * principal, a regulator) have no Wapzio account and never will.
 */
export async function GET(request: NextRequest) {
  const queryString = request.nextUrl.searchParams.toString();

  try {
    const response = await fetch(`${PUBLIC_API_URL}/compliance/sub-processors?${queryString}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    return passThroughJson(response, "Sub-processor register");
  } catch (error) {
    return unreachable("Sub-processor register fetch", error);
  }
}
