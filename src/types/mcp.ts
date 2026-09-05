// AI Assistant (MCP) types — mirrors wapzio-backend/mcp/approval.js serializeApproval()

export type McpApprovalStatus = "pending" | "approved" | "rejected" | "expired" | "consumed";

export type McpScope = "read" | "campaigns:draft" | "campaigns:send" | "templates:draft" | "templates:submit";

export const MCP_SCOPES: McpScope[] = ["read", "campaigns:draft", "campaigns:send", "templates:draft", "templates:submit"];

export interface McpApprovalDetails {
  campaign_name?: string;
  template_name?: string;
  language_code?: string;
  total_recipients?: number;
  scheduled_at?: string | null;
  category?: string;
  body?: string;
}

export interface McpApproval {
  approval_id: string;
  action: string;
  status: McpApprovalStatus;
  summary: string;
  details: McpApprovalDetails | null;
  resource_type: string;
  resource_id: string;
  client_name: string | null;
  approved_via: "elicitation" | "dashboard" | null;
  approved_at: string | null;
  rejected_at: string | null;
  reject_reason: string | null;
  used_at: string | null;
  expires_at: string;
  created_at: string;
  approve_url: string | null;
}

export interface McpApprovalListResponse {
  success: boolean;
  data: {
    approvals: McpApproval[];
    pagination: { page: number; limit: number; total: number; pages: number };
  };
}

export interface McpApprovalResponse {
  success: boolean;
  message?: string;
  data: McpApproval;
}
