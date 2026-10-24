import type {
  RecoveryCopySuggestResponse,
  RecoveryFlow,
  RecoveryFlowResponse,
  StoreGenericResponse,
} from "@/src/types/ecommerce";

import { baseApi } from "./baseApi";

export type RecoveryFlowUpdate = Partial<
  Pick<
    RecoveryFlow,
    | "is_active"
    | "steps"
    | "quiet_hours"
    | "max_messages_per_contact_per_day"
    | "min_cart_value"
    | "require_opt_in"
    | "waba_id"
  >
>;

export const cartRecoveryApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["CartRecoveryFlow"] })
  .injectEndpoints({
    endpoints: (builder) => ({

      getRecoveryFlow: builder.query<RecoveryFlowResponse, string>({
        query: (storeId) => `/ecommerce/recovery/${storeId}`,
        providesTags: ["CartRecoveryFlow"],
      }),

      updateRecoveryFlow: builder.mutation<
        { success: boolean; data: { flow: RecoveryFlow } },
        { storeId: string; body: RecoveryFlowUpdate }
      >({
        query: ({ storeId, body }) => ({
          url: `/ecommerce/recovery/${storeId}`,
          method: "PUT",
          body,
        }),
        invalidatesTags: ["CartRecoveryFlow"],
      }),

      /**
       * Drafts the copy for every switched-on step. Creates nothing: the drafts
       * go to the template builder and the merchant submits them to Meta.
       */
      suggestRecoveryCopy: builder.mutation<
        RecoveryCopySuggestResponse,
        { storeId: string; tone?: string; language?: string; notes?: string }
      >({
        query: ({ storeId, ...body }) => ({
          url: `/ecommerce/recovery/${storeId}/suggest-copy`,
          method: "POST",
          body,
        }),
      }),

      sendRecoveryTest: builder.mutation<
        StoreGenericResponse,
        { storeId: string; phone: string; step: number }
      >({
        query: ({ storeId, ...body }) => ({
          url: `/ecommerce/recovery/${storeId}/test-send`,
          method: "POST",
          body,
        }),
      }),

    }),
  });

export const {
  useGetRecoveryFlowQuery,
  useUpdateRecoveryFlowMutation,
  useSuggestRecoveryCopyMutation,
  useSendRecoveryTestMutation,
} = cartRecoveryApi;
