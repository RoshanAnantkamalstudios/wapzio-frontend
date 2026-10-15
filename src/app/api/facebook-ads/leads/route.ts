/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";

/**
 * Leads by campaign. JSON for the table; with `format=csv` the backend
 * answers with a file, which is passed through untouched so the browser
 * saves it under the name the backend chose.
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const queryString = request.nextUrl.searchParams.toString();
    const wantCsv = request.nextUrl.searchParams.get("format") === "csv";

    const response = await fetch(`${PUBLIC_API_URL}/facebook-ads/leads${queryString ? `?${queryString}` : ""}`, {
      headers: {
        ...(wantCsv ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(request.headers.get("x-workspace-id") ? { "x-workspace-id": request.headers.get("x-workspace-id") as string } : {}),
      },
    });

    if (wantCsv && response.ok) {
      const body = await response.text();
      return new NextResponse(body, {
        status: 200,
        headers: {
          "Content-Type": response.headers.get("content-type") || "text/csv; charset=utf-8",
          "Content-Disposition": response.headers.get("content-disposition") || 'attachment; filename="meta-ads-leads.csv"',
          "Cache-Control": "no-store",
        },
      });
    }

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error("Error in getFbCampaignLeads proxy:", error);
    return NextResponse.json({ success: false, message: "Internal server error", error: error.message }, { status: 500 });
  }
}
