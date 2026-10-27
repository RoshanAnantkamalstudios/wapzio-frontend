import { AiKeyStatus, AIModelsResponse, AISettings, AISettingsResponse } from "@/src/types/settings";
import { baseApi } from "./baseApi";

export const settingsApi = baseApi.enhanceEndpoints({ addTagTypes: ["Settings"] }).injectEndpoints({
  endpoints: (builder) => ({
    getSettings: builder.query({
      query: (params) => ({
        url: "/setting",
        params,
      }),
    }),
    getUserSettings: builder.query<AISettingsResponse, void>({
      query: () => ({
        url: "/setup",
        method: "GET",
      }),
      providesTags: ["Settings"],
    }),
    getAllModels: builder.query<AIModelsResponse, void>({
      query: () => ({
        url: "/setup/models",
        method: "GET",
      }),
    }),
    updateUserSettings: builder.mutation<void, Partial<AISettings> | FormData>({
      query: (body) => ({
        url: "/setup",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Settings"],
    }),
    /*
     * Ask the provider whether a key works, without saving it.
     *
     * A rejected key comes back as a successful response carrying
     * `data.status: "invalid"` — the request worked, the credential did not.
     * Invalidates Settings because testing the STORED key updates the stored
     * verdict on the server.
     */
    verifyAiKey: builder.mutation<
      { success: boolean; data: { status: AiKeyStatus | "unknown"; message: string; provider: string; model: string } },
      { api_key?: string; ai_model?: string | null }
    >({
      query: (body) => ({
        url: "/setup/ai-key/verify",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Settings"],
    }),
    logCookieConsent: builder.mutation<
      void,
      {
        consent_id: string;
        consent_type: "accept" | "decline" | "preferences";
        preferences: any;
        banner_version: string;
        user_agent: string;
      }
    >({
      query: (body) => ({
        url: "/setting/cookie-consent",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useGetSettingsQuery,
  useGetUserSettingsQuery,
  useGetAllModelsQuery,
  useUpdateUserSettingsMutation,
  useVerifyAiKeyMutation,
  useLogCookieConsentMutation,
} = settingsApi;
