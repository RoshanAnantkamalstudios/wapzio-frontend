import { baseApi } from "./baseApi";
import type { OAuthConsentResponse, OAuthConsentDecisionResponse } from "@/src/types/oauth";

// AI Assistant OAuth consent screen — one request, one decision. No list, no cache
// beyond the single txn being viewed, so no tag invalidation is needed here.
export const oauthConsentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOAuthConsent: builder.query<OAuthConsentResponse, string>({
      query: (txn) => ({ url: "/oauth/consent", params: { txn } })
    }),
    approveOAuthConsent: builder.mutation<OAuthConsentDecisionResponse, string>({
      query: (txn) => ({ url: "/oauth/consent/approve", method: "POST", body: { txn } })
    }),
    denyOAuthConsent: builder.mutation<OAuthConsentDecisionResponse, string>({
      query: (txn) => ({ url: "/oauth/consent/deny", method: "POST", body: { txn } })
    })
  })
});

export const { useGetOAuthConsentQuery, useApproveOAuthConsentMutation, useDenyOAuthConsentMutation } = oauthConsentApi;
