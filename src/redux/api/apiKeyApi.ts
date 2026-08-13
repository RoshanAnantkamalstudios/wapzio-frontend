 
import { baseApi } from "./baseApi";
import type {
  ApiKey,
  GenericApiResponse,
  ApiKeyListResponse,
  CreateApiKeyResponse,
} from "@/src/types/integrationTools";

// Re-export for backward compatibility
export type { ApiKey, ApiKeyListResponse, CreateApiKeyResponse };

// Alias for existing code using GenericResponse
export type GenericResponse = GenericApiResponse;

export const apiKeyApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["ApiKeys"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getApiKeys: builder.query<
        ApiKeyListResponse,
        { page?: number; limit?: number }
      >({
        query: (params) => ({
          url: "/developer/api-keys",
          params,
        }),
        providesTags: ["ApiKeys"],
      }),
      createApiKey: builder.mutation<CreateApiKeyResponse, { name: string }>({
        query: (data) => ({
          url: "/developer/api-keys",
          method: "POST",
          body: data,
        }),
        invalidatesTags: ["ApiKeys"],
      }),
      // Returns a file, not JSON — the component turns the blob into a download.
      downloadPostmanCollection: builder.mutation<Blob, { type: "collection" | "environment" }>({
        query: ({ type }) => ({
          url: "/developer/api-keys/postman-collection",
          params: { type },
          responseHandler: (response) => response.blob(),
        }),
      }),
      deleteApiKey: builder.mutation<GenericResponse, { ids: string[] }>({
        query: (data) => ({
          url: "/developer/api-keys/delete",
          method: "POST",
          body: data,
        }),
        invalidatesTags: ["ApiKeys"],
      }),
    }),
  });

export const {
  useGetApiKeysQuery,
  useCreateApiKeyMutation,
  useDeleteApiKeyMutation,
  useDownloadPostmanCollectionMutation,
} = apiKeyApi;
