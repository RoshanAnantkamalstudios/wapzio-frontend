/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * Trades the one-time ticket in a handoff link for the session behind it.
 *
 * Unauthenticated by necessity — the browser arriving here from the partner
 * panel has no session on this origin yet, which is the reason the ticket
 * exists. The ticket is the credential: thirty-two random bytes, redeemable
 * once, dead ninety seconds after it was minted.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.text();

    const response = await fetch(`${BACKEND_API_URL}/impersonation/redeem`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      cache: "no-store",
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error("Redeem impersonation ticket proxy error:", error);
    return NextResponse.json({ success: false, message: error.message || "Internal server error" }, { status: 500 });
  }
}
