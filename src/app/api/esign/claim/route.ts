import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { authoption } from "../../auth/[...nextauth]/authOption";

/**
 * POST /api/esign/claim
 *
 * The one authenticated leg of the signing flow: it binds a finished Aadhaar
 * signature to the signed-in account. The session token is read here rather
 * than taken from the incoming request, so a caller cannot hand us somebody
 * else's bearer token and claim a signature onto their account.
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const body = await request.json().catch(() => ({}));

    const response = await fetch(`${PUBLIC_API_URL}/esign/claim`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { success: false, message: "Could not reach the signing service.", details: message },
      { status: 502 }
    );
  }
}
