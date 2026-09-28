import { baseApi } from "./baseApi";

export type IntegrationStatus = "connected" | "expired" | "error" | "disconnected";

export interface IntegrationOption {
  value: string;
  label: string;
}

export interface IntegrationAdvancedField {
  key: string;
  label: string;
  type: "text" | "boolean" | "select" | "number";
  placeholder?: string;
  help?: string;
  options?: IntegrationOption[];
  default?: unknown;
}

export interface IntegrationRecipeDef {
  key: string;
  title: string;
  description: string;
  triggers: string[];
  defaults: Record<string, unknown>;
  advanced: IntegrationAdvancedField[];
}

export interface IntegrationConnectQuestion {
  key: string;
  label: string;
  help?: string;
  type: "select";
  options: IntegrationOption[];
  default?: string;
}

export interface IntegrationRecipeStats {
  runs: number;
  failures: number;
  last_run_at: string | null;
  last_success_at: string | null;
  last_error: string;
  last_error_at: string | null;
}

export interface IntegrationRecipeState {
  key: string;
  enabled: boolean;
  settings: Record<string, unknown>;
  stats: IntegrationRecipeStats;
  enabled_at: string | null;
}

export interface IntegrationConnection {
  id: string;
  provider: string;
  status: IntegrationStatus;
  account: { label: string; email: string; region: string; region_label: string };
  recipes: IntegrationRecipeState[];
  health: {
    last_success_at: string | null;
    last_error: string;
    last_error_at: string | null;
    consecutive_failures: number;
  };
  connected_at?: string;
  updated_at?: string;
}

export interface IntegrationProvider {
  key: string;
  name: string;
  tagline: string;
  description: string;
  category: string;
  brand_color: string;
  website: string;
  available: boolean;
  setup_hint: string | null;
  connect_questions: IntegrationConnectQuestion[];
  recipes: IntegrationRecipeDef[];
  redirect_uri: string;
  connection: IntegrationConnection | null;
}

export type IntegrationRunStatus = "success" | "failed" | "retrying" | "skipped";

export interface IntegrationRun {
  id: string;
  recipe: string;
  event: string;
  event_label: string;
  status: IntegrationRunStatus;
  summary: string;
  error_kind: string;
  error_message: string;
  technical: unknown;
  external_url: string;
  subject: { name?: string; phone?: string; reference?: string };
  attempt: number;
  is_test: boolean;
  created_at: string;
}

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

/** A platform that calls INTO Wapzio with an API key — the other direction. */
export type ApiConnectionStatus = "connected" | "idle" | "waiting" | "paused";

export interface ApiConnection {
  id: string;
  name: string;
  platform: string;
  platform_name: string;
  color: string;
  status: ApiConnectionStatus;
  paused: boolean;
  prefix: string;
  last_used_at: string | null;
  calls_total: number;
  calls_24h: number;
  failures_24h: number;
  created_at: string;
}

export interface ApiPlatform {
  key: string;
  name: string;
  color: string;
}

export interface ApiActivity {
  id: string;
  endpoint: string;
  method: string;
  outcome: "success" | "client_error" | "auth_error" | "rate_limited" | "upstream_error" | "server_error";
  status_code: number | null;
  error_message: string;
  duration_ms: number | null;
  created_at: string;
}

export interface IntegrationListResponse {
  success: boolean;
  data: IntegrationProvider[];
  events: Record<string, { label: string; description: string }>;
  api_connections: ApiConnection[];
  api_platforms: ApiPlatform[];
  public_api: { base_url: string };
}

export interface CreateApiConnectionResponse {
  success: boolean;
  message?: string;
  data?: { connection: ApiConnection; api_key: string; public_api: { base_url: string } };
}

export interface IntegrationRunListResponse {
  success: boolean;
  data: IntegrationRun[];
  pagination: Pagination;
}

export interface IntegrationConnectionResponse {
  success: boolean;
  data: IntegrationConnection;
}

export const integrationApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["Integrations", "IntegrationRuns", "ApiConnectionActivity", "ApiKeys"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      createApiConnection: builder.mutation<CreateApiConnectionResponse, { name: string; platform: string }>({
        query: (body) => ({ url: "/integrations/api-connections", method: "POST", body }),
        // ApiKeys too: the same key appears in Integration Tools' key manager.
        invalidatesTags: ["Integrations", "ApiKeys"],
      }),
      updateApiConnection: builder.mutation<
        { success: boolean; data?: ApiConnection; message?: string },
        { id: string; enabled?: boolean; name?: string; platform?: string }
      >({
        query: ({ id, ...body }) => ({ url: `/integrations/api-connections/${id}`, method: "PATCH", body }),
        invalidatesTags: ["Integrations", "ApiKeys"],
      }),
      deleteApiConnection: builder.mutation<{ success: boolean; message?: string }, string>({
        query: (id) => ({ url: `/integrations/api-connections/${id}`, method: "DELETE" }),
        invalidatesTags: ["Integrations", "ApiKeys"],
      }),
      getApiConnectionActivity: builder.query<{ success: boolean; data: ApiActivity[] }, string>({
        query: (id) => ({ url: `/integrations/api-connections/${id}/activity` }),
        providesTags: ["ApiConnectionActivity"],
      }),
      getIntegrations: builder.query<IntegrationListResponse, void>({
        query: () => ({ url: "/integrations" }),
        providesTags: ["Integrations"],
      }),
      startIntegrationConnect: builder.mutation<{ success: boolean; data?: { url: string }; message?: string }, { provider: string; answers?: Record<string, string> }>({
        query: ({ provider, answers }) => ({ url: `/integrations/${provider}/connect`, method: "POST", body: { answers: answers || {} } }),
      }),
      testIntegrationConnection: builder.mutation<{ success: boolean; data?: { ok: boolean; message: string }; message?: string }, string>({
        query: (id) => ({ url: `/integrations/connections/${id}/test`, method: "POST" }),
        invalidatesTags: ["Integrations"],
      }),
      updateIntegrationRecipe: builder.mutation<
        IntegrationConnectionResponse,
        { id: string; recipe: string; enabled?: boolean; settings?: Record<string, unknown> }
      >({
        query: ({ id, recipe, ...body }) => ({ url: `/integrations/connections/${id}/recipes/${recipe}`, method: "PATCH", body }),
        invalidatesTags: ["Integrations"],
      }),
      sendIntegrationRecipeTest: builder.mutation<
        { success: boolean; data?: { summary: string; external_url: string | null }; message?: string },
        { id: string; recipe: string }
      >({
        query: ({ id, recipe }) => ({ url: `/integrations/connections/${id}/recipes/${recipe}/test`, method: "POST" }),
        invalidatesTags: ["IntegrationRuns", "Integrations"],
      }),
      getIntegrationRuns: builder.query<IntegrationRunListResponse, { id: string; page?: number; limit?: number; status?: string }>({
        query: ({ id, ...params }) => ({ url: `/integrations/connections/${id}/runs`, params }),
        providesTags: ["IntegrationRuns"],
      }),
      disconnectIntegration: builder.mutation<{ success: boolean; message?: string }, string>({
        query: (id) => ({ url: `/integrations/connections/${id}`, method: "DELETE" }),
        invalidatesTags: ["Integrations", "IntegrationRuns"],
      }),
    }),
  });

export const {
  useCreateApiConnectionMutation,
  useUpdateApiConnectionMutation,
  useDeleteApiConnectionMutation,
  useGetApiConnectionActivityQuery,
  useGetIntegrationsQuery,
  useStartIntegrationConnectMutation,
  useTestIntegrationConnectionMutation,
  useUpdateIntegrationRecipeMutation,
  useSendIntegrationRecipeTestMutation,
  useGetIntegrationRunsQuery,
  useDisconnectIntegrationMutation,
} = integrationApi;
