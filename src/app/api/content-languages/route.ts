import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";

/**
 * Which languages this tenant writes to contacts in.
 *
 * Read by every open builder on mount, so it stays as thin as the upstream call
 * — no caching here: a tenant who has just switched Marathi on and reloaded the
 * builder must see Marathi, not a stale list.
 */

const LABEL = "/api/content-languages";

export async function GET() {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const response = await fetch(`${PUBLIC_API_URL}/content-languages`, {
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      cache: "no-store",
    });

    return await passThroughJson(response, `GET ${LABEL}`);
  } catch (error) {
    return unreachable(`GET ${LABEL}`, error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const body = await request.json();

    const response = await fetch(`${PUBLIC_API_URL}/content-languages`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });

    return await passThroughJson(response, `PUT ${LABEL}`);
  } catch (error) {
    return unreachable(`PUT ${LABEL}`, error);
  }
}
