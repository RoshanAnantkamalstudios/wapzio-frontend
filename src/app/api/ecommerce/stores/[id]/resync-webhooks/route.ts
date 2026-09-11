import { NextRequest } from "next/server";

import { forwardStoreAction } from "../../_forward";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return forwardStoreAction(request, id, "resync-webhooks");
}
