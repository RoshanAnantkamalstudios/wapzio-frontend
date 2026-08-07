import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants";
import { getServerSession } from "next-auth/next";
import { NextRequest, NextResponse } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

/**
 * Proxy for the order desk's sub-resources. One file instead of a dozen
 * near-identical ones, but the first path segment is checked against an
 * allowlist so this cannot be used to reach an arbitrary backend route.
 *
 * `status` and `send-payment-link` have their own files; Next matches those
 * static segments before this catch-all, so they keep working unchanged.
 */
const ALLOWED_ACTIONS = new Set([
  "detail",
  "window",
  "payment",
  "shipping",
  "pricing",
  "note",
  "customer",
  "items",
  "cancel",
  "send-summary",
  "send-template",
]);

const forward = async (request: NextRequest, params: Promise<{ order_id: string; action: string[] }>, method: string) => {
  const session = await getServerSession(authoption);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { order_id, action } = await params;
  const segments = action || [];

  if (segments.length === 0 || !ALLOWED_ACTIONS.has(segments[0])) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Only items/:item_id nests any deeper.
  if (segments.length > 2 || (segments.length === 2 && segments[0] !== "items")) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const path = segments.map(encodeURIComponent).join("/");
  const query = request.nextUrl.searchParams.toString();
  const url = `${PUBLIC_API_URL}/ecommerce-order/orders/${encodeURIComponent(order_id)}/${path}${query ? `?${query}` : ""}`;

  let body: string | undefined;
  if (method !== "GET" && method !== "DELETE") {
    // A POST with no body is normal here (send-summary, send-template), so an
    // unparseable body is not an error.
    try {
      body = JSON.stringify(await request.json());
    } catch {
      body = undefined;
    }
  }

  try {
    const response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
      ...(body !== undefined ? { body } : {}),
    });

    // A backend that does not know this route answers with an HTML error page,
    // not JSON. Blindly calling response.json() turned that into an opaque 500
    // and hid the real cause — a backend running older code than the frontend.
    return passThroughJson(response, `Order desk ${method} ${segments.join("/")}`);
  } catch (error) {
    return unreachable(`Order desk ${method} ${segments.join("/")}`, error);
  }
};

export async function GET(request: NextRequest, { params }: { params: Promise<{ order_id: string; action: string[] }> }) {
  return forward(request, params, "GET");
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ order_id: string; action: string[] }> }) {
  return forward(request, params, "POST");
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ order_id: string; action: string[] }> }) {
  return forward(request, params, "PUT");
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ order_id: string; action: string[] }> }) {
  return forward(request, params, "DELETE");
}
