import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants";
import { getServerSession } from "next-auth/next";
import { NextRequest, NextResponse } from "next/server";

/**
 * Streams the consent ledger CSV through untouched.
 *
 * Unlike the other privacy routes this one must not parse the body as JSON —
 * the response is a file the tenant hands to a complainant or a regulator as
 * their own record of consent, and re-encoding it here would corrupt it.
 */
export async function GET(request: NextRequest) {
  const session = await getServerSession(authoption);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const queryString = request.nextUrl.searchParams.toString();

  try {
    const response = await fetch(`${PUBLIC_API_URL}/privacy/consents/export?${queryString}`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });

    if (!response.ok) {
      return NextResponse.json({ success: false, error: "Export failed" }, { status: response.status });
    }

    return new NextResponse(response.body, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition":
          response.headers.get("content-disposition") || 'attachment; filename="consent-ledger.csv"',
      },
    });
  } catch (error) {
    console.error("Consent ledger export: could not reach the API server", error);
    return NextResponse.json({ success: false, error: "Could not reach the API server" }, { status: 502 });
  }
}
