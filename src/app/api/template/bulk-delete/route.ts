/* eslint-disable @typescript-eslint/no-explicit-any */
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const body = await request.json();
    const response = await fetch(`${PUBLIC_API_URL}/template/bulk-delete`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });

    // A partial failure (some templates refused by Meta) is reported inside the JSON,
    // so the body is always worth returning verbatim rather than collapsing to a string.
    const text = await response.text();
    try {
      return NextResponse.json(text ? JSON.parse(text) : {}, { status: response.status });
    } catch {
      return NextResponse.json(
        { error: "Failed to delete templates", details: text.substring(0, 300) },
        { status: response.status },
      );
    }
  } catch (error: any) {
    return NextResponse.json({ error: "Internal server error", details: error.message }, { status: 500 });
  }
}
