import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";

/**
 * Machine-translates builder text into one language.
 *
 * A model call behind two proxies, so it is given room: a flow's worth of
 * strings takes longer than the default fetch budget, and a timeout here would
 * charge the tenant for a translation they never receive.
 */

const LABEL = "POST /api/content-languages/translate";

export const maxDuration = 120;

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const body = await request.json();

    const response = await fetch(`${PUBLIC_API_URL}/content-languages/translate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });

    return await passThroughJson(response, LABEL);
  } catch (error) {
    return unreachable(LABEL, error);
  }
}
