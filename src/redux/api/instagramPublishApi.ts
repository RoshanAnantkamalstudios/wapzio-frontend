import { baseApi } from "./baseApi";

export const instagramPublishApi = baseApi.enhanceEndpoints({ addTagTypes: ["SocialMedia"] }).injectEndpoints({
  endpoints: (builder) => ({
    // Account type and remaining daily quota, resolved before the user picks
    // media so a Creator account or an exhausted quota is reported up front.
    getInstagramPublishEligibility: builder.query({
      query: (params) => ({
        url: "/instagram-publish/eligibility",
        params,
      }),
    }),
    // Images finish in seconds, so one call covers create, wait and publish.
    publishInstagramImage: builder.mutation({
      query: (body) => ({
        url: "/instagram-publish/image",
        method: "POST",
        body,
      }),
      invalidatesTags: ["SocialMedia"],
    }),
    // Reels are three calls: Instagram re-encodes the video, which takes longer
    // than a request can be held open, so the browser drives the wait.
    startInstagramReel: builder.mutation({
      query: (body) => ({
        url: "/instagram-publish/reel",
        method: "POST",
        body,
      }),
    }),
    getInstagramContainerStatus: builder.query({
      query: (params) => ({
        url: "/instagram-publish/container-status",
        params,
      }),
    }),
    publishInstagramContainer: builder.mutation({
      query: (body) => ({
        url: "/instagram-publish/publish-container",
        method: "POST",
        body,
      }),
      invalidatesTags: ["SocialMedia"],
    }),
  }),
});

export const {
  useLazyGetInstagramPublishEligibilityQuery,
  usePublishInstagramImageMutation,
  useStartInstagramReelMutation,
  useLazyGetInstagramContainerStatusQuery,
  usePublishInstagramContainerMutation,
} = instagramPublishApi;
