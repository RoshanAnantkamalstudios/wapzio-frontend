/* eslint-disable @typescript-eslint/no-explicit-any */
import { ApiResponse } from "@/src/types/shared";
import { baseApi } from "./baseApi";

export const facebookApi = baseApi.enhanceEndpoints({ addTagTypes: ["FacebookPage", "FacebookAdAccount", "FacebookAdCampaign", "FacebookAdSet", "FacebookAd", "FacebookLeadForm", "FacebookAudience", "FacebookCreative"] }).injectEndpoints({
  endpoints: (builder) => ({
    getFacebookPages: builder.query<ApiResponse, { page?: number; limit?: number; search?: string; sortBy?: string; sortOrder?: string; workspaceId?: string; all?: boolean } | void>({
      query: (params) => ({
        url: "facebook/pages",
        params: params || {},
      }),
      providesTags: ["FacebookPage"],
    }),
    syncFacebookPages: builder.mutation<ApiResponse, void>({
      query: () => ({
        url: "/facebook/sync",
        method: "POST",
      }),
      invalidatesTags: ["FacebookPage"],
    }),
    getFacebookAdAccounts: builder.query<ApiResponse, { page?: number; limit?: number; search?: string; sortBy?: string; sortOrder?: string; workspaceId?: string; all?: boolean } | void>({
      query: (params) => ({
        url: "/facebook-ads/ad-accounts",
        params: params || {},
      }),
      providesTags: ["FacebookAdAccount"],
    }),
    syncFacebookAdAccounts: builder.mutation<ApiResponse, void>({
      query: () => ({
        url: "/facebook-ads/ad-accounts/sync",
        method: "POST",
      }),
      invalidatesTags: ["FacebookAdAccount"],
    }),
    updateFacebookDefaults: builder.mutation<ApiResponse, { default_page_id: string | null }>({
      query: (body) => ({
        url: "/facebook/defaults",
        method: "POST",
        body,
      }),
      invalidatesTags: ["FacebookPage"],
    }),
    syncLinkedSocialAccounts: builder.mutation<ApiResponse, void>({
      query: () => ({
        url: "/facebook/linked-accounts/sync",
        method: "POST",
      }),
      invalidatesTags: ["FacebookPage"],
    }),
    disconnectFacebookPage: builder.mutation<ApiResponse, string>({
      query: (id) => ({
        url: `/facebook/pages/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["FacebookPage"],
    }),

    // Campaigns
    getFbAdCampaigns: builder.query<ApiResponse, any>({
      query: (params) => ({
        url: "/facebook-ads/campaigns",
        params,
      }),
      providesTags: ["FacebookAdCampaign"],
    }),
    getFbAdCampaignById: builder.query<ApiResponse, string>({
      query: (id) => `/facebook-ads/campaigns/${id}`,
      providesTags: (result, error, id) => [{ type: "FacebookAdCampaign", id }],
    }),
    createFbAdCampaign: builder.mutation<ApiResponse, any>({
      query: (body) => ({
        url: "/facebook-ads/campaigns",
        method: "POST",
        body,
      }),
      invalidatesTags: ["FacebookAdCampaign"],
    }),
    updateFbAdCampaign: builder.mutation<ApiResponse, { id: string; body: any }>({
      query: ({ id, body }) => ({
        url: `/facebook-ads/campaigns/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["FacebookAdCampaign"],
    }),
    deleteFbAdCampaign: builder.mutation<ApiResponse, string>({
      query: (id) => ({
        url: `/facebook-ads/campaigns/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["FacebookAdCampaign"],
    }),
    syncFbAdCampaigns: builder.mutation<ApiResponse, { ad_account_id: string }>({
      query: (body) => ({
        url: "/facebook-ads/sync-external",
        method: "POST",
        body,
      }),
      invalidatesTags: ["FacebookAdCampaign"],
    }),
    updateFbAdCampaignStatus: builder.mutation<ApiResponse, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/facebook-ads/campaigns/${id}/status`,
        method: "POST",
        body: { status },
      }),
      invalidatesTags: ["FacebookAdCampaign"],
    }),
    syncFbAdCampaignStatus: builder.mutation<ApiResponse, string>({
      query: (id) => ({
        url: `/facebook-ads/campaigns/${id}/sync`,
        method: "POST",
      }),
      invalidatesTags: ["FacebookAdCampaign", "FacebookAdSet", "FacebookAd"],
    }),
    getFbAdHierarchy: builder.query<ApiResponse, { ad_account_id?: string } | void>({
      query: (params) => ({
        url: "/facebook-ads/hierarchy",
        params: params || {},
      }),
      providesTags: ["FacebookAdCampaign"],
    }),
    updateFbAdBudget: builder.mutation<ApiResponse, { level: string; id: string; body: any }>({
      query: ({ level, id, body }) => ({
        url: `/facebook-ads/budget/${level}/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["FacebookAdCampaign", "FacebookAdSet"],
    }),

    // Review step. Neither of these creates anything on Meta: `validate`
    // sends the payload with Meta's validate_only option and `estimate`
    // only reads an audience size.
    validateFbAdCampaign: builder.mutation<ApiResponse, any>({
      query: (body) => ({
        url: "/facebook-ads/validate",
        method: "POST",
        body,
      }),
    }),
    getFbAdDeliveryEstimate: builder.mutation<ApiResponse, any>({
      query: (body) => ({
        url: "/facebook-ads/delivery-estimate",
        method: "POST",
        body,
      }),
    }),

    // Ad Sets
    //
    // One spelling, "ad-sets", matching the backend route exactly. There used
    // to be two proxy folders — /adsets and /ad-sets — where /adsets/[id] read
    // as "the ad sets of campaign [id]" on GET and "ad set [id]" on PATCH and
    // DELETE. Listing an ad set's siblings now lives under the campaign that
    // owns them, which is where the backend puts it too.
    getAdSetsByCampaign: builder.query<ApiResponse, { campaignId: string; params: any }>({
      query: ({ campaignId, params }) => ({
        url: `/facebook-ads/campaigns/${campaignId}/ad-sets`,
        params,
      }),
      providesTags: ["FacebookAdSet"],
    }),
    getFbAdSetById: builder.query<ApiResponse, string>({
      query: (id) => `/facebook-ads/ad-sets/${id}`,
      providesTags: (result, error, id) => [{ type: "FacebookAdSet", id }],
    }),
    createFbAdSet: builder.mutation<ApiResponse, any>({
      query: (body) => ({
        url: "/facebook-ads/ad-sets",
        method: "POST",
        body,
      }),
      invalidatesTags: ["FacebookAdSet"],
    }),
    updateFbAdSet: builder.mutation<ApiResponse, { id: string; body: any }>({
      query: ({ id, body }) => ({
        url: `/facebook-ads/ad-sets/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["FacebookAdSet"],
    }),
    deleteFbAdSet: builder.mutation<ApiResponse, string>({
      query: (id) => ({
        url: `/facebook-ads/ad-sets/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["FacebookAdSet"],
    }),

    // Ads
    getFbAdById: builder.query<ApiResponse, string>({
      query: (id) => `/facebook-ads/ads/detail/${id}`,
      providesTags: (result, error, id) => [{ type: "FacebookAd", id }],
    }),
    getAdsByAdSet: builder.query<ApiResponse, { adsetId: string; params: any }>({
      query: ({ adsetId, params }) => ({
        url: `/facebook-ads/ads/${adsetId}`,
        params,
      }),
      providesTags: ["FacebookAd"],
    }),
    createFbAd: builder.mutation<ApiResponse, any>({
      query: (body) => ({
        url: "/facebook-ads/ads",
        method: "POST",
        body,
      }),
      invalidatesTags: ["FacebookAd"],
    }),
    updateFbAd: builder.mutation<ApiResponse, { id: string; body: any }>({
      query: ({ id, body }) => ({
        url: `/facebook-ads/ads/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["FacebookAd"],
    }),
    deleteFbAd: builder.mutation<ApiResponse, string>({
      query: (id) => ({
        url: `/facebook-ads/ads/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["FacebookAd"],
    }),
    // Asks Meta for the real state of every ad in the ad set — in review,
    // rejected and why, running — and stores it. Reads only; changes nothing
    // on Meta.
    refreshFbAdStatuses: builder.mutation<ApiResponse, string>({
      query: (adsetId) => ({
        url: `/facebook-ads/ad-sets/${adsetId}/ads/refresh`,
        method: "POST",
      }),
      invalidatesTags: ["FacebookAd"],
    }),
    // The same for the ad sets of a campaign (and the campaign itself), and
    // for the campaigns of an ad account.
    refreshFbAdSetStatuses: builder.mutation<ApiResponse, string>({
      query: (campaignId) => ({
        url: `/facebook-ads/campaigns/${campaignId}/ad-sets/refresh`,
        method: "POST",
      }),
      invalidatesTags: ["FacebookAdSet", "FacebookAdCampaign"],
    }),
    refreshFbCampaignStatuses: builder.mutation<ApiResponse, { ad_account_id: string }>({
      query: (body) => ({
        url: "/facebook-ads/campaigns/refresh",
        method: "POST",
        body,
      }),
      invalidatesTags: ["FacebookAdCampaign"],
    }),
    // Meta's own rendering of an ad. A published ad by id; a draft as
    // multipart, the way the publish sends it. Meta's iframe links expire, so
    // the published one is kept only briefly.
    getFbAdMetaPreview: builder.query<ApiResponse, { adId: string; format: string }>({
      query: ({ adId, format }) => `/facebook-ads/ads/${adId}/preview?format=${encodeURIComponent(format)}`,
      keepUnusedDataFor: 120,
    }),
    generateFbAdMetaPreview: builder.mutation<ApiResponse, FormData>({
      query: (body) => ({
        url: "/facebook-ads/preview",
        method: "POST",
        body,
      }),
    }),
    // Custom, lookalike and saved audiences of an ad account, read from Meta
    // each time; a lookalike is the one write and refreshes the list.
    getFbAudiences: builder.query<ApiResponse, { ad_account_id: string; q?: string }>({
      query: (params) => ({
        url: "/facebook-ads/audiences",
        params,
      }),
      providesTags: ["FacebookAudience"],
    }),
    createFbLookalike: builder.mutation<ApiResponse, { ad_account_id: string; origin_audience_id: string; country: string; ratio: number; name?: string }>({
      query: (body) => ({
        url: "/facebook-ads/audiences/lookalike",
        method: "POST",
        body,
      }),
      invalidatesTags: ["FacebookAudience"],
    }),
    // AI help for the ad's words and picture, with the tenant's own model.
    generateFbAdCopy: builder.mutation<ApiResponse, any>({
      query: (body) => ({
        url: "/facebook-ads/ai/copy",
        method: "POST",
        body,
      }),
    }),
    // Build with AI: a short brief becomes a whole campaign the wizard opens
    // with. Creates nothing on Meta, so it invalidates nothing.
    generateFbAdCampaignPlan: builder.mutation<ApiResponse, any>({
      query: (body) => ({
        url: "/facebook-ads/ai/campaign-plan",
        method: "POST",
        body,
      }),
    }),
    generateFbAdImage: builder.mutation<ApiResponse, any>({
      query: (body) => ({
        url: "/facebook-ads/ai/image",
        method: "POST",
        body,
      }),
    }),
    // One screen per ad account: cards, what needs attention, campaigns with
    // spend and leads. The backend asks Meta on every read, so a refetch is a
    // real refresh.
    getFbAdsOverview: builder.query<ApiResponse, { ad_account_id?: string; days: number | string }>({
      query: (params) => ({
        url: "/facebook-ads/overview",
        params,
      }),
      providesTags: ["FacebookAdCampaign"],
      keepUnusedDataFor: 60,
    }),
    // Leads by campaign: form submissions and WhatsApp chats in one paged
    // list. Same tag as the overview, so a campaign change refreshes both.
    getFbCampaignLeads: builder.query<
      ApiResponse,
      { ad_account_id?: string; campaign_id?: string; days: string; source: string; page: number; limit: number }
    >({
      query: (params) => ({
        url: "/facebook-ads/leads",
        params,
      }),
      providesTags: ["FacebookAdCampaign"],
      keepUnusedDataFor: 60,
    }),

    // Creative Library — saved creatives, apart from any campaign.
    getFbCreatives: builder.query<
      ApiResponse,
      { page?: number; limit?: number; search?: string; creative_type?: string; status?: string; source?: string }
    >({
      query: (params) => ({
        url: "/facebook-ads/creatives",
        params,
      }),
      providesTags: ["FacebookCreative"],
    }),
    getFbCreative: builder.query<ApiResponse, string>({
      query: (id) => `/facebook-ads/creatives/${id}`,
      providesTags: (result, error, id) => [{ type: "FacebookCreative", id }],
    }),
    // Multipart: the wizard may be saving a file it has not uploaded yet.
    createFbCreative: builder.mutation<ApiResponse, FormData>({
      query: (body) => ({
        url: "/facebook-ads/creatives",
        method: "POST",
        body,
      }),
      invalidatesTags: ["FacebookCreative"],
    }),
    updateFbCreative: builder.mutation<ApiResponse, { id: string; body: any }>({
      query: ({ id, body }) => ({
        url: `/facebook-ads/creatives/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["FacebookCreative"],
    }),
    deleteFbCreative: builder.mutation<ApiResponse, string>({
      query: (id) => ({
        url: `/facebook-ads/creatives/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["FacebookCreative"],
    }),
    markFbCreativeUsed: builder.mutation<ApiResponse, string>({
      query: (id) => ({
        url: `/facebook-ads/creatives/${id}/use`,
        method: "POST",
      }),
      invalidatesTags: ["FacebookCreative"],
    }),

    getFbAdInsights: builder.query<ApiResponse, { level: string; id: string; days?: number }>({
      query: ({ level, id, days }) =>
        `/facebook-ads/insights/${level}/${id}${days ? `?days=${days}` : ""}`,
    }),

    connectFacebook: builder.mutation<ApiResponse, { access_token: string }>({
      query: (body) => ({
        url: "/facebook/connect",
        method: "POST",
        body,
      }),
      invalidatesTags: ["FacebookPage", "FacebookAdAccount"],
    }),
    getFacebookLeadForms: builder.query<ApiResponse, { page_id: string }>({
      query: (params) => ({
        url: "facebook-leads/forms",
        params,
      }),
      providesTags: ["FacebookLeadForm"],
    }),
    getConnectedFacebookLeadForms: builder.query<ApiResponse, void>({
      query: () => ({
        url: "facebook-leads/forms/connected",
      }),
      providesTags: ["FacebookLeadForm"],
    }),
    connectLeadForm: builder.mutation<ApiResponse, { page_id: string; form_id: string; form_name: string; tag_ids: string[] }>({
      query: (body) => ({
        url: "facebook-leads/forms/connect",
        method: "POST",
        body,
      }),
      invalidatesTags: ["FacebookLeadForm"],
    }),
    getFacebookLeadFormById: builder.query<ApiResponse, string>({
      query: (id) => `facebook-leads/forms/${id}`,
      providesTags: (result, error, id) => [{ type: "FacebookLeadForm", id }],
    }),
    syncFacebookLeadFormFields: builder.mutation<ApiResponse, string>({
      query: (id) => ({
        url: `facebook-leads/forms/${id}/sync-fields`,
        method: "POST",
      }),
      invalidatesTags: (result, error, id) => ["FacebookLeadForm", { type: "FacebookLeadForm", id }],
    }),
    updateFacebookLeadFormMapping: builder.mutation<ApiResponse, { id: string; body: any }>({
      query: ({ id, body }) => ({
        url: `facebook-leads/forms/${id}/mapping`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (result, error, { id }) => ["FacebookLeadForm", { type: "FacebookLeadForm", id }],
    }),
    getFacebookLeadFormLeads: builder.query<ApiResponse, { id: string; page?: number; limit?: number; status?: string }>({
      query: ({ id, ...params }) => ({
        url: `facebook-leads/forms/${id}/leads`,
        params,
      }),
      providesTags: (result, error, { id }) => [{ type: "FacebookLeadForm", id }],
    }),
    disconnectFacebookLeadForm: builder.mutation<ApiResponse, string>({
      query: (id) => ({
        url: `facebook-leads/forms/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["FacebookLeadForm"],
    }),
    createInstantForm: builder.mutation<ApiResponse, any>({
      query: (body) => ({
        url: "facebook-leads/forms/create",
        method: "POST",
        body,
      }),
      invalidatesTags: ["FacebookLeadForm"],
    }),
    // Build with AI: a sentence about the business becomes the whole lead
    // form. Creates nothing on Meta or here, so it invalidates nothing — the
    // plan goes into the create dialog and the client still presses Create.
    generateLeadFormPlan: builder.mutation<ApiResponse, any>({
      query: (body) => ({
        url: "facebook-leads/ai/form-plan",
        method: "POST",
        body,
      }),
    }),
    subscribePageToLeadgen: builder.mutation<ApiResponse, string>({
      query: (pageId) => ({
        url: `facebook-leads/pages/${pageId}/subscribe`,
        method: "POST",
      }),
      invalidatesTags: ["FacebookLeadForm"],
    }),
  }),
});

export const {
  useGetFacebookLeadFormLeadsQuery,
  useGetFacebookPagesQuery,
  useSyncFacebookPagesMutation,
  useGetFacebookAdAccountsQuery,
  useSyncFacebookAdAccountsMutation,
  useSyncLinkedSocialAccountsMutation,
  useUpdateFacebookDefaultsMutation,
  useDisconnectFacebookPageMutation,
  useConnectFacebookMutation,
  
  // Campaigns
  useGetFbAdCampaignsQuery,
  useGetFbAdCampaignByIdQuery,
  useCreateFbAdCampaignMutation,
  useUpdateFbAdCampaignMutation,
  useDeleteFbAdCampaignMutation,
  useSyncFbAdCampaignsMutation,
  useUpdateFbAdCampaignStatusMutation,
  useSyncFbAdCampaignStatusMutation,
  useGetFbAdHierarchyQuery,
  useUpdateFbAdBudgetMutation,

  // Review
  useValidateFbAdCampaignMutation,
  useGetFbAdDeliveryEstimateMutation,

  // Ad Sets
  useGetAdSetsByCampaignQuery,
  useGetFbAdSetByIdQuery,
  useCreateFbAdSetMutation,
  useUpdateFbAdSetMutation,
  useDeleteFbAdSetMutation,

  // Ads
  useGetAdsByAdSetQuery,
  useGetFbAdByIdQuery,
  useCreateFbAdMutation,
  useUpdateFbAdMutation,
  useDeleteFbAdMutation,
  useRefreshFbAdStatusesMutation,
  useRefreshFbAdSetStatusesMutation,
  useRefreshFbCampaignStatusesMutation,
  useLazyGetFbAdMetaPreviewQuery,
  useGenerateFbAdMetaPreviewMutation,
  useGetFbAudiencesQuery,
  useCreateFbLookalikeMutation,
  useGenerateFbAdCopyMutation,
  useGenerateFbAdCampaignPlanMutation,
  useGenerateFbAdImageMutation,
  useGetFbAdsOverviewQuery,
  useGetFbCampaignLeadsQuery,
  useGetFbCreativesQuery,
  useGetFbCreativeQuery,
  useCreateFbCreativeMutation,
  useUpdateFbCreativeMutation,
  useDeleteFbCreativeMutation,
  useMarkFbCreativeUsedMutation,

  // Insights
  useGetFbAdInsightsQuery,

  // Lead Forms
  useGetFacebookLeadFormsQuery,
  useGetConnectedFacebookLeadFormsQuery,
  useConnectLeadFormMutation,
  useGetFacebookLeadFormByIdQuery,
  useSyncFacebookLeadFormFieldsMutation,
  useUpdateFacebookLeadFormMappingMutation,
  useDisconnectFacebookLeadFormMutation,
  useCreateInstantFormMutation,
  useGenerateLeadFormPlanMutation,
  useSubscribePageToLeadgenMutation,
} = facebookApi;
