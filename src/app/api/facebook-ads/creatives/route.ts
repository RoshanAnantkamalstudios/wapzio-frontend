/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";

const authHeaders = (request: NextRequest, token?: string) => ({
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
  ...(request.headers.get("x-workspace-id") ? { "x-workspace-id": request.headers.get("x-workspace-id") as string } : {}),
});

/** Creative Library list. */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const queryString = request.nextUrl.searchParams.toString();
    const response = await fetch(`${PUBLIC_API_URL}/facebook-ads/creatives${queryString ? `?${queryString}` : ""}`, {
      headers: { "Content-Type": "application/json", ...authHeaders(request, token) },
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error("Error in listFbCreatives proxy:", error);
    return NextResponse.json({ success: false, message: "Internal server error", error: error.message }, { status: 500 });
  }
}

/**
 * Save a creative. Multipart passthrough, like the preview proxy: the
 * wizard may be saving an image it has not uploaded anywhere yet.
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const contentType = request.headers.get("content-type") || "";
    let formData: FormData;
    if (contentType.includes("multipart/form-data")) {
      formData = await request.formData();
    } else if (contentType.includes("application/json")) {
      const body = await request.json();
      formData = new FormData();
      Object.keys(body).forEach((key) => {
        const value = body[key];
        if (typeof value === "object" && value !== null) formData.append(key, JSON.stringify(value));
        else if (value !== undefined && value !== null) formData.append(key, String(value));
      });
    } else {
      return NextResponse.json({ success: false, message: "Unsupported Content-Type" }, { status: 400 });
    }

    const response = await fetch(`${PUBLIC_API_URL}/facebook-ads/creatives`, {
      method: "POST",
      headers: authHeaders(request, token),
      body: formData,
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error("Error in createFbCreative proxy:", error);
    return NextResponse.json({ success: false, message: "Internal server error", error: error.message }, { status: 500 });
  }
}
