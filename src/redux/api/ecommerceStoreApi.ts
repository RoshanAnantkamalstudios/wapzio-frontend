import type {
  CreateStorePayload,
  StoreGenericResponse,
  StoreListResponse,
  StoreResponse,
  StoreTestResponse,
  UpdateStorePayload,
} from "@/src/types/ecommerce";

import { baseApi } from "./baseApi";

export const ecommerceStoreApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["EcommerceStores"] })
  .injectEndpoints({
    endpoints: (builder) => ({

      getEcommerceStores: builder.query<StoreListResponse, { platform?: string } | void>({
        query: (params) => {
          const platform = params && "platform" in params ? params.platform : undefined;
          return platform ? `/ecommerce/stores?platform=${platform}` : "/ecommerce/stores";
        },
        providesTags: ["EcommerceStores"],
      }),

      getEcommerceStore: builder.query<StoreResponse, string>({
        query: (id) => `/ecommerce/stores/${id}`,
        providesTags: ["EcommerceStores"],
      }),

      createEcommerceStore: builder.mutation<StoreResponse, CreateStorePayload>({
        query: (body) => ({
          url: "/ecommerce/stores",
          method: "POST",
          body,
        }),
        invalidatesTags: ["EcommerceStores"],
      }),

      updateEcommerceStore: builder.mutation<StoreResponse, { id: string; body: UpdateStorePayload }>({
        query: ({ id, body }) => ({
          url: `/ecommerce/stores/${id}`,
          method: "PUT",
          body,
        }),
        invalidatesTags: ["EcommerceStores"],
      }),

      deleteEcommerceStore: builder.mutation<StoreGenericResponse, string>({
        query: (id) => ({
          url: `/ecommerce/stores/${id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["EcommerceStores"],
      }),

      // Writes the verdict back onto the store row, so the list must refetch.
      testEcommerceStore: builder.mutation<StoreTestResponse, string>({
        query: (id) => ({
          url: `/ecommerce/stores/${id}/test`,
          method: "POST",
        }),
        invalidatesTags: ["EcommerceStores"],
      }),

      resyncStoreWebhooks: builder.mutation<StoreResponse, string>({
        query: (id) => ({
          url: `/ecommerce/stores/${id}/resync-webhooks`,
          method: "POST",
        }),
        invalidatesTags: ["EcommerceStores"],
      }),

      rotateStoreIngestToken: builder.mutation<StoreResponse, string>({
        query: (id) => ({
          url: `/ecommerce/stores/${id}/rotate-token`,
          method: "POST",
        }),
        invalidatesTags: ["EcommerceStores"],
      }),

      // A mutation rather than a query on purpose: the secret is fetched on demand
      // and never kept in the RTK cache.
      revealStoreSigningSecret: builder.mutation<{ success: boolean; data: { signing_secret: string } }, string>({
        query: (id) => ({
          url: `/ecommerce/stores/${id}/signing-secret`,
          method: "GET",
        }),
      }),

      setStoreSignatureRequirement: builder.mutation<StoreResponse, { id: string; required: boolean; confirm?: boolean }>({
        query: ({ id, ...body }) => ({
          url: `/ecommerce/stores/${id}/signature-requirement`,
          method: "POST",
          body,
        }),
        invalidatesTags: ["EcommerceStores"],
      }),

    }),
  });

export const {
  useGetEcommerceStoresQuery,
  useGetEcommerceStoreQuery,
  useCreateEcommerceStoreMutation,
  useUpdateEcommerceStoreMutation,
  useDeleteEcommerceStoreMutation,
  useTestEcommerceStoreMutation,
  useResyncStoreWebhooksMutation,
  useRotateStoreIngestTokenMutation,
  useRevealStoreSigningSecretMutation,
  useSetStoreSignatureRequirementMutation,
} = ecommerceStoreApi;
