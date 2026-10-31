/* eslint-disable @typescript-eslint/no-explicit-any */
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";

/**
 * One proxy for every /api/whatsapp/groups/* call.
 *
 * Written as a catch-all rather than a file per endpoint on purpose: the
 * sequences proxies were a file per endpoint and every one of them rebuilt the
 * header object by hand, so x-workspace-id was dropped on all five and the
 * backend never learned which workspace was asking. Here the header is
 * forwarded in exactly one place.
 */

type Ctx = { params: Promise<{ path?: string[] }> };

const upstream = async (request: NextRequest, ctx: Ctx, method: string) => {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const workspaceId = request.headers.get("x-workspace-id");

    const { path } = await ctx.params;
    const suffix = path?.length ? `/${path.join("/")}` : "";
    const query = request.nextUrl.searchParams.toString();

    // A GET/DELETE may legitimately carry a body (removing participants does),
    // but an empty one must not be forwarded as "".
    let body: string | undefined;
    if (method !== "GET") {
      const raw = await request.text();
      body = raw && raw.length ? raw : undefined;
    }

    const response = await fetch(`${PUBLIC_API_URL}/whatsapp/groups${suffix}${query ? `?${query}` : ""}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
      },
      ...(body ? { body } : {}),
    });

    const data = await response.json().catch(() => ({
      success: false,
      message: "WhatsApp Groups service returned an unreadable response",
    }));
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error("WhatsApp groups proxy error:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to reach the WhatsApp Groups service" },
      { status: 500 }
    );
  }
};

export const GET = (request: NextRequest, ctx: Ctx) => upstream(request, ctx, "GET");
export const POST = (request: NextRequest, ctx: Ctx) => upstream(request, ctx, "POST");
export const PUT = (request: NextRequest, ctx: Ctx) => upstream(request, ctx, "PUT");
export const DELETE = (request: NextRequest, ctx: Ctx) => upstream(request, ctx, "DELETE");
