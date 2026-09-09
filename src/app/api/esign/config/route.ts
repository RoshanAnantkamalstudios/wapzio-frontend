import { PUBLIC_API_URL } from "@/src/constants";
import { NextResponse } from "next/server";

/*
 * Public — sign-up happens before an account exists, so there is no session to
 * attach. nginx has no `location /api`, so without this file the browser gets a
 * Next 404 and never reaches Express.
 */
export async function GET() {
  try {
    const response = await fetch(`${PUBLIC_API_URL}/esign/config`, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    // Fail closed for the feature, not for the page: the form still works, it
    // simply does not offer signing.
    return NextResponse.json({ success: true, data: { enabled: false } }, { status: 200 });
  }
}
