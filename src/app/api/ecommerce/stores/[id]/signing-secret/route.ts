import { NextRequest } from "next/server";

import { forwardStoreRequest } from "../../_forward";

// Carries a credential: never statically cached.
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return forwardStoreRequest(request, id, "signing-secret", "GET");
}
