import { baseApi } from "./baseApi";

/**
 * The flow-building agent.
 *
 * Everything except the run itself is an ordinary request. The run streams, and
 * a stream cannot go through RTK Query — `runAgentStream` below does it with
 * fetch, because the POST body carries the request and EventSource only does
 * GET.
 */
export type AgentEvent =
  | { type: "session"; session_id: string; status: string }
  | { type: "thinking"; turn: number }
  | { type: "tool"; tool: string; kind: string; why?: string | null; input?: unknown }
  | { type: "tool_result"; tool: string; ok: boolean; error?: string | null; result?: unknown }
  | { type: "refused"; tool: string; reason: string }
  | { type: "questions"; questions: string[]; message?: string | null }
  | {
      type: "done";
      session_id: string;
      status: string;
      message?: string | null;
      next_steps?: string[];
      created_flow_ids?: string[];
      error?: string | null;
    }
  | { type: "error"; code: string; message: string };

export type AgentApproval = {
  id: string;
  session_id?: string;
  action: string;
  label: string;
  warning: string | null;
  target_type: string;
  target_id: string;
  target_name: string;
  reason: string;
  status: "pending" | "approved" | "rejected" | "done" | "failed" | "expired";
  note?: string;
  created_at: string;
};

export const aiAgentApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["AiAgentSessions", "AiAgentApprovals"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getAgentSessions: builder.query({
        query: (params: { limit?: number } | void) =>
          `/ai/agent/sessions${params?.limit ? `?limit=${params.limit}` : ""}`,
        providesTags: ["AiAgentSessions"],
      }),
      getAgentSession: builder.query({
        query: (id: string) => `/ai/agent/sessions/${id}`,
        providesTags: ["AiAgentSessions"],
      }),
      getAgentApprovals: builder.query({
        query: (params: { status?: string } | void) =>
          `/ai/agent/approvals${params?.status ? `?status=${params.status}` : ""}`,
        providesTags: ["AiAgentApprovals"],
      }),
      getAgentBudget: builder.query({
        query: () => "/ai/agent/budget",
      }),
      decideAgentApproval: builder.mutation({
        query: ({ id, decision, note }: { id: string; decision: "approve" | "reject"; note?: string }) => ({
          url: `/ai/agent/approvals/${id}/decide`,
          method: "POST",
          body: { decision, note },
        }),
        invalidatesTags: ["AiAgentApprovals"],
      }),
      completeAgentApproval: builder.mutation({
        query: ({ id, ok, result }: { id: string; ok: boolean; result?: unknown }) => ({
          url: `/ai/agent/approvals/${id}/complete`,
          method: "POST",
          body: { ok, result },
        }),
        invalidatesTags: ["AiAgentApprovals"],
      }),
    }),
  });

export const {
  useGetAgentSessionsQuery,
  useGetAgentSessionQuery,
  useGetAgentApprovalsQuery,
  useGetAgentBudgetQuery,
  useDecideAgentApprovalMutation,
  useCompleteAgentApprovalMutation,
} = aiAgentApi;

/**
 * Runs the agent and calls back on every event.
 *
 * Hand-rolled rather than RTK Query because the point is to see the steps as
 * they happen — a person watching an agent work on their own account should not
 * get a spinner and then a flow. The frames are Server-Sent Events, which are
 * separated by a blank line, so the buffer is split on that and anything after
 * the last complete frame is kept for the next chunk.
 */
export async function runAgentStream(
  body: { request: string; session_id?: string; flow_id?: string; execution_id?: string },
  onEvent: (event: AgentEvent) => void,
  options: { workspaceId?: string; signal?: AbortSignal; diagnose?: boolean } = {},
): Promise<void> {
  const response = await fetch(options.diagnose ? "/api/ai/agent/diagnose" : "/api/ai/agent", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(options.workspaceId ? { "x-workspace-id": options.workspaceId } : {}),
    },
    body: JSON.stringify({ ...body, stream: true }),
    signal: options.signal,
  });

  // A refusal arrives as JSON with a code the panel needs — NO_AI_MODEL points
  // at AI settings rather than reading as a failure.
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/event-stream")) {
    let payload: { code?: string; message?: string } = {};
    try {
      payload = await response.json();
    } catch {
      payload = { message: `The builder could not be reached (${response.status}).` };
    }
    onEvent({
      type: "error",
      code: payload.code || "AGENT_FAILED",
      message: payload.message || "The builder could not finish.",
    });
    return;
  }

  if (!response.body) {
    onEvent({ type: "error", code: "NO_STREAM", message: "The builder sent no events." });
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const flush = (frame: string) => {
    const dataLine = frame
      .split("\n")
      .find((line) => line.startsWith("data:"));
    if (!dataLine) return;
    try {
      onEvent(JSON.parse(dataLine.slice(5).trim()));
    } catch {
      // A frame we cannot read is not worth taking the stream down for.
    }
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let split = buffer.indexOf("\n\n");
    while (split !== -1) {
      flush(buffer.slice(0, split));
      buffer = buffer.slice(split + 2);
      split = buffer.indexOf("\n\n");
    }
  }

  if (buffer.trim()) flush(buffer);
}
