/* eslint-disable @typescript-eslint/no-explicit-any */
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authoption } from "../../../auth/[...nextauth]/authOption";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

// Unlike the sibling routes this one proxies a file, not JSON — the body is passed through
// untouched and the backend's Content-Disposition is preserved so the browser saves it
// with the right filename.
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string;

    const { searchParams } = new URL(request.url);
    const queryString = searchParams.toString();

    const response = await fetch(
      `${BACKEND_API_URL}/api-keys/postman-collection${queryString ? `?${queryString}` : ""}`,
      {
        method: "GET",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      return NextResponse.json(
        { message: data.message || "Failed to download Postman collection" },
        { status: response.status }
      );
    }

    const body = await response.text();
    const isEnvironment = searchParams.get("type") === "environment";
    const fallbackName = isEnvironment
      ? "Wapzio-CRM-API.postman_environment.json"
      : "Wapzio-CRM-Integration-API.postman_collection.json";

    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition":
          response.headers.get("content-disposition") || `attachment; filename="${fallbackName}"`,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Internal server error" }, { status: 500 });
  }
}
