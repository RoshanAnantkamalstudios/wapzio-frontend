import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";

export async function GET() {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const response = await fetch(`${PUBLIC_API_URL}/dashboard/today`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    });

    return passThroughJson(response, "GET /api/dashboard/today");
  } catch (error) {
    return unreachable("GET /api/dashboard/today", error);
  }
}
