import { PUBLIC_API_URL } from "@/src/constants";
import { NextRequest } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ reference: string }> }) {
  try {
    const { reference } = await params;

    const response = await fetch(`${PUBLIC_API_URL}/compliance/status/${encodeURIComponent(reference)}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    return passThroughJson(response, "Compliance status lookup");
  } catch (error) {
    return unreachable("Compliance status lookup", error);
  }
}
