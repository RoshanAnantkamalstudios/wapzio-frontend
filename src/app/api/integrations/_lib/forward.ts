import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

/**
 * One forwarder for every /api/integrations/* proxy: attaches the session
 * bearer token and hands the backend's answer back untouched.
 */
export const forward = async (
  label: string,
  path: string,
  init: { method?: string; body?: unknown; search?: string } = {},
) => {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const response = await fetch(`${PUBLIC_API_URL}/integrations${path}${init.search ? `?${init.search}` : ""}`, {
      method: init.method || "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
    });

    return passThroughJson(response, label);
  } catch (error) {
    return unreachable(label, error);
  }
};
