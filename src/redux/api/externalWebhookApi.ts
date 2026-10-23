import { baseApi } from "./baseApi";

export type ExternalWebhookEvent =
  | "message.received"
  | "message.sent"
  | "message.status"
  | "order.cod_confirmed"
  | "order.cod_cancelled"
  | "order.feedback";

export interface ExternalWebhookHeader {
  key: string;
  value: string;
}

export interface ExternalWebhook {
  id: string;
  name: string;
  url: string;
  secret: string;
  events: ExternalWebhookEvent[];
  custom_headers: ExternalWebhookHeader[];
  is_active: boolean;
  stats?: {
    total_deliveries?: number;
    total_failed?: number;
    last_delivery_at?: string | null;
    last_status_code?: number | null;
    last_error?: string | null;
  };
  created_at?: string;
  updated_at?: string;
}

export interface ExternalWebhookDelivery {
  id: string;
  event: string;
  url: string;
  attempt: number;
  success: boolean;
  status_code: number | null;
  error: string | null;
  duration_ms: number | null;
  is_test: boolean;
  payload: unknown;
  response_body: string | null;
  created_at: string;
}

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

export interface ExternalWebhookListResponse {
  success: boolean;
  data: ExternalWebhook[];
  pagination: Pagination;
}

export interface ExternalWebhookDeliveryListResponse {
  success: boolean;
  data: ExternalWebhookDelivery[];
  pagination: Pagination;
}

export interface ExternalWebhookMutationResponse {
  success: boolean;
  message?: string;
  data?: ExternalWebhook;
}

export interface ExternalWebhookTestResponse {
  success: boolean;
  message?: string;
  data?: {
    success: boolean;
    status_code?: number | null;
    error?: string;
    duration_ms?: number | null;
  };
}

export interface ExternalWebhookPayload {
  name?: string;
  url?: string;
  events?: ExternalWebhookEvent[];
  custom_headers?: ExternalWebhookHeader[];
  is_active?: boolean;
}

export const externalWebhookApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["ExternalWebhooks", "ExternalWebhookDeliveries"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getExternalWebhooks: builder.query<ExternalWebhookListResponse, { page?: number; limit?: number; search?: string }>({
        query: (params) => ({ url: "/developer/webhooks", params }),
        providesTags: ["ExternalWebhooks"],
      }),
      createExternalWebhook: builder.mutation<ExternalWebhookMutationResponse, ExternalWebhookPayload>({
        query: (body) => ({ url: "/developer/webhooks", method: "POST", body }),
        invalidatesTags: ["ExternalWebhooks"],
      }),
      updateExternalWebhook: builder.mutation<ExternalWebhookMutationResponse, { id: string; body: ExternalWebhookPayload }>({
        query: ({ id, body }) => ({ url: `/developer/webhooks/${id}`, method: "PUT", body }),
        invalidatesTags: ["ExternalWebhooks"],
      }),
      toggleExternalWebhook: builder.mutation<ExternalWebhookMutationResponse, string>({
        query: (id) => ({ url: `/developer/webhooks/${id}/toggle`, method: "PATCH" }),
        invalidatesTags: ["ExternalWebhooks"],
      }),
      testExternalWebhook: builder.mutation<ExternalWebhookTestResponse, { id: string; event?: ExternalWebhookEvent }>({
        query: ({ id, event }) => ({ url: `/developer/webhooks/${id}/test`, method: "POST", body: { event } }),
        invalidatesTags: ["ExternalWebhookDeliveries", "ExternalWebhooks"],
      }),
      regenerateExternalWebhookSecret: builder.mutation<{ success: boolean; message?: string; data?: { id: string; secret: string } }, string>({
        query: (id) => ({ url: `/developer/webhooks/${id}/regenerate-secret`, method: "POST" }),
        invalidatesTags: ["ExternalWebhooks"],
      }),
      deleteExternalWebhook: builder.mutation<{ success: boolean; message?: string }, string>({
        query: (id) => ({ url: `/developer/webhooks/${id}`, method: "DELETE" }),
        invalidatesTags: ["ExternalWebhooks"],
      }),
      getExternalWebhookDeliveries: builder.query<
        ExternalWebhookDeliveryListResponse,
        { id: string; page?: number; limit?: number; status?: string }
      >({
        query: ({ id, ...params }) => ({ url: `/developer/webhooks/${id}/deliveries`, params }),
        providesTags: ["ExternalWebhookDeliveries"],
      }),
    }),
  });

export const {
  useGetExternalWebhooksQuery,
  useCreateExternalWebhookMutation,
  useUpdateExternalWebhookMutation,
  useToggleExternalWebhookMutation,
  useTestExternalWebhookMutation,
  useRegenerateExternalWebhookSecretMutation,
  useDeleteExternalWebhookMutation,
  useGetExternalWebhookDeliveriesQuery,
} = externalWebhookApi;
