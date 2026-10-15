/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";

const authHeaders = (request: NextRequest, token?: string) => ({
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
  ...(request.headers.get("x-workspace-id") ? { "x-workspace-id": request.headers.get("x-workspace-id") as string } : {}),
});

type Params = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const response = await fetch(`${PUBLIC_API_URL}/facebook-ads/creatives/${id}`, {
      headers: { "Content-Type": "application/json", ...authHeaders(request, token) },
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error("Error in getFbCreative proxy:", error);
    return NextResponse.json({ success: false, message: "Internal server error", error: error.message }, { status: 500 });
  }
}

/** Rename, status, tags, texts — and a replacement image, so multipart too. */
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const contentType = request.headers.get("content-type") || "";
    let formData: FormData;
    if (contentType.includes("multipart/form-data")) {
      formData = await request.formData();
    } else {
      const body = await request.json();
      formData = new FormData();
      Object.keys(body).forEach((key) => {
        const value = body[key];
        if (typeof value === "object" && value !== null) formData.append(key, JSON.stringify(value));
        else if (value !== undefined && value !== null) formData.append(key, String(value));
      });
    }

    const response = await fetch(`${PUBLIC_API_URL}/facebook-ads/creatives/${id}`, {
      method: "PUT",
      headers: authHeaders(request, token),
      body: formData,
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error("Error in updateFbCreative proxy:", error);
    return NextResponse.json({ success: false, message: "Internal server error", error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const response = await fetch(`${PUBLIC_API_URL}/facebook-ads/creatives/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json", ...authHeaders(request, token) },
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error("Error in deleteFbCreative proxy:", error);
    return NextResponse.json({ success: false, message: "Internal server error", error: error.message }, { status: 500 });
  }
}
