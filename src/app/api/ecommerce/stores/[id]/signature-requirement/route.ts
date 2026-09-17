import { NextRequest } from "next/server";

import { forwardStoreRequest } from "../../_forward";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return forwardStoreRequest(request, id, "signature-requirement", "POST");
}
