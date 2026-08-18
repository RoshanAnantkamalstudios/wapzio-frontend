import { baseApi } from "./baseApi";

export const instagramPublishApi = baseApi.enhanceEndpoints({ addTagTypes: ["SocialMedia"] }).injectEndpoints({
  endpoints: (builder) => ({
    // Account type and remaining daily quota, resolved before the user picks an
    // image so a Creator account or an exhausted quota is reported up front.
    getInstagramPublishEligibility: builder.query({
      query: (params) => ({
        url: "/instagram-publish/eligibility",
        params,
      }),
    }),
    publishInstagramImage: builder.mutation({
      query: (body) => ({
        url: "/instagram-publish/image",
        method: "POST",
        body,
      }),
      // A new post should appear in the automation grid without a manual refresh.
      invalidatesTags: ["SocialMedia"],
    }),
  }),
});

export const { useLazyGetInstagramPublishEligibilityQuery, usePublishInstagramImageMutation } = instagramPublishApi;
