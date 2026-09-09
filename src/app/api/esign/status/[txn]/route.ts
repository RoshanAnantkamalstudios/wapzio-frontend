import { PUBLIC_API_URL } from "@/src/constants";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ txn: string }> }) {
  try {
    const { txn } = await params;
    const response = await fetch(`${PUBLIC_API_URL}/esign/status/${encodeURIComponent(txn)}`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { success: false, message: "Could not check the signature.", details: message },
      { status: 502 }
    );
  }
}
