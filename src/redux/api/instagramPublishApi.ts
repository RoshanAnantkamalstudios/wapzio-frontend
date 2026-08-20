import { baseApi } from "./baseApi";

export const instagramPublishApi = baseApi.enhanceEndpoints({ addTagTypes: ["SocialMedia", "InstagramScheduled"] }).injectEndpoints({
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
    // A carousel is created in two calls: the item containers first, then the parent
    // once the browser has seen every child finish processing.
    startInstagramCarousel: builder.mutation({
      query: (body) => ({
        url: "/instagram-publish/carousel",
        method: "POST",
        body,
      }),
    }),
    finalizeInstagramCarousel: builder.mutation({
      query: (body) => ({
        url: "/instagram-publish/carousel/finalize",
        method: "POST",
        body,
      }),
    }),
    // Stories are their own media type, published through the same poll-then-publish
    // pair as reels rather than as a feed post.
    startInstagramStory: builder.mutation({
      query: (body) => ({
        url: "/instagram-publish/story",
        method: "POST",
        body,
      }),
    }),
    // Location tagging needs the Facebook Page id of the place; the backend answers
    // supported:false rather than an error when the tenant's token cannot search.
    searchInstagramLocations: builder.query({
      query: (params) => ({
        url: "/instagram-publish/locations",
        params,
      }),
    }),
    // Instagram's API cannot schedule, so a scheduled post is stored on our side and
    // published by a cron when it is due.
    scheduleInstagramPost: builder.mutation({
      query: (body) => ({
        url: "/instagram-publish/schedule",
        method: "POST",
        body,
      }),
      invalidatesTags: ["InstagramScheduled"],
    }),
    getScheduledInstagramPosts: builder.query({
      query: (params) => ({
        url: "/instagram-publish/scheduled",
        params,
      }),
      providesTags: ["InstagramScheduled"],
    }),
    cancelScheduledInstagramPost: builder.mutation({
      query: (id) => ({
        url: `/instagram-publish/scheduled/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["InstagramScheduled"],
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
  useStartInstagramCarouselMutation,
  useFinalizeInstagramCarouselMutation,
  useStartInstagramStoryMutation,
  useStartInstagramReelMutation,
  useLazySearchInstagramLocationsQuery,
  useScheduleInstagramPostMutation,
  useGetScheduledInstagramPostsQuery,
  useCancelScheduledInstagramPostMutation,
  useLazyGetInstagramContainerStatusQuery,
  usePublishInstagramContainerMutation,
} = instagramPublishApi;
