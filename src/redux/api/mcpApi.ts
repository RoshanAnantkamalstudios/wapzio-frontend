import { baseApi } from "./baseApi";
import type { CreateApiKeyResponse } from "@/src/types/integrationTools";
import type { McpApprovalListResponse, McpApprovalResponse, McpScope } from "@/src/types/mcp";

// AI Assistant (MCP): the human side of the approval gate, plus MCP keys with scopes.
// Approvals are tenant-wide (an AI client acts on the whole account), so the
// x-workspace-id header baseApi adds is simply ignored by the backend here.
export const mcpApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["McpApprovals", "ApiKeys"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getMcpApprovals: builder.query<McpApprovalListResponse, { status?: string; page?: number; limit?: number }>({
        query: (params) => ({ url: "/developer/mcp-approvals", params }),
        providesTags: ["McpApprovals"],
      }),
      getMcpApproval: builder.query<McpApprovalResponse, string>({
        query: (id) => ({ url: `/developer/mcp-approvals/${id}` }),
        providesTags: ["McpApprovals"],
      }),
      approveMcpApproval: builder.mutation<McpApprovalResponse, string>({
        query: (id) => ({ url: `/developer/mcp-approvals/${id}/approve`, method: "POST", body: {} }),
        invalidatesTags: ["McpApprovals"],
      }),
      rejectMcpApproval: builder.mutation<McpApprovalResponse, { id: string; reason?: string }>({
        query: ({ id, reason }) => ({ url: `/developer/mcp-approvals/${id}/reject`, method: "POST", body: { reason } }),
        invalidatesTags: ["McpApprovals"],
      }),
      // Same endpoint the API Credentials tab uses; this one also carries scopes.
      createMcpKey: builder.mutation<CreateApiKeyResponse, { name: string; scopes: McpScope[] }>({
        query: (data) => ({ url: "/developer/api-keys", method: "POST", body: data }),
        invalidatesTags: ["ApiKeys"],
      }),
    }),
  });

export const {
  useGetMcpApprovalsQuery,
  useGetMcpApprovalQuery,
  useApproveMcpApprovalMutation,
  useRejectMcpApprovalMutation,
  useCreateMcpKeyMutation,
} = mcpApi;
