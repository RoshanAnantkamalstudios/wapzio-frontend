/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";
import type {
  CatalogueCollection,
  CatalogueCollectionPayload,
  CatalogueCollectionsResponse,
  CatalogueSettings,
  CatalogueSettingsResponse,
  SendCollectionPayload,
} from "@/src/types/catalogue";

export const catalogueSettingsApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["CatalogueCollection", "CatalogueSetting"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getCatalogueCollections: builder.query<
        CatalogueCollectionsResponse,
        { page?: number; limit?: number; search?: string; sort_by?: string; sort_order?: string; catalog_id?: string }
      >({
        query: (params) => ({ url: "/catalogue/collections", params }),
        providesTags: ["CatalogueCollection"],
      }),

      getCatalogueCollectionById: builder.query<{ success: boolean; data: CatalogueCollection }, string>({
        query: (id) => `/catalogue/collections/${id}`,
        providesTags: (result, error, id) => [{ type: "CatalogueCollection", id }],
      }),

      createCatalogueCollection: builder.mutation<
        { success: boolean; message: string; data: CatalogueCollection },
        CatalogueCollectionPayload
      >({
        query: (body) => ({ url: "/catalogue/collections", method: "POST", body }),
        invalidatesTags: ["CatalogueCollection"],
      }),

      updateCatalogueCollection: builder.mutation<
        { success: boolean; message: string; data: CatalogueCollection },
        { id: string; data: CatalogueCollectionPayload }
      >({
        query: ({ id, data }) => ({ url: `/catalogue/collections/${id}`, method: "PUT", body: data }),
        invalidatesTags: ["CatalogueCollection"],
      }),

      deleteCatalogueCollection: builder.mutation<{ success: boolean; message: string }, string>({
        query: (id) => ({ url: `/catalogue/collections/${id}`, method: "DELETE" }),
        invalidatesTags: ["CatalogueCollection"],
      }),

      bulkDeleteCatalogueCollections: builder.mutation<{ success: boolean; data: any }, { ids: string[] }>({
        query: (body) => ({ url: "/catalogue/collections/bulk-delete", method: "POST", body }),
        invalidatesTags: ["CatalogueCollection"],
      }),

      sendCatalogueCollection: builder.mutation<
        { success: boolean; message: string; data: any },
        { id: string; data: SendCollectionPayload }
      >({
        query: ({ id, data }) => ({ url: `/catalogue/collections/${id}/send`, method: "POST", body: data }),
      }),

      getCatalogueSettings: builder.query<CatalogueSettingsResponse, void>({
        query: () => "/catalogue/settings",
        providesTags: ["CatalogueSetting"],
      }),

      // Sent as FormData because the storefront logo is uploaded on the same
      // save; the browser sets the multipart boundary itself.
      updateCatalogueSettings: builder.mutation<
        { success: boolean; message: string; data: CatalogueSettings },
        FormData
      >({
        query: (body) => ({ url: "/catalogue/settings", method: "PUT", body }),
        invalidatesTags: ["CatalogueSetting"],
      }),
    }),
  });

export const {
  useGetCatalogueCollectionsQuery,
  useGetCatalogueCollectionByIdQuery,
  useCreateCatalogueCollectionMutation,
  useUpdateCatalogueCollectionMutation,
  useDeleteCatalogueCollectionMutation,
  useBulkDeleteCatalogueCollectionsMutation,
  useSendCatalogueCollectionMutation,
  useGetCatalogueSettingsQuery,
  useUpdateCatalogueSettingsMutation,
} = catalogueSettingsApi;
