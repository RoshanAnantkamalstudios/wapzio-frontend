import { baseApi } from "./baseApi";

export const facebookPublishApi = baseApi.enhanceEndpoints({ addTagTypes: ["SocialMedia", "InstagramScheduled"] }).injectEndpoints({
  endpoints: (builder) => ({
    // Which Page(s) are connected, and the active one's name/avatar. Facebook has
    // no account-type or daily-quota concept the way Instagram does, so this is a
    // simpler check than getInstagramPublishEligibility.
    getFacebookPublishEligibility: builder.query({
      query: (params) => ({
        url: "/facebook-publish/eligibility",
        params,
      }),
    }),
    // One call: text, a single photo, a single video, or several photos all
    // publish in one request — Facebook has no container to poll before the post
    // exists, unlike Instagram.
    publishFacebookPost: builder.mutation({
      query: (body) => ({
        url: "/facebook-publish/post",
        method: "POST",
        body,
      }),
      invalidatesTags: ["SocialMedia"],
    }),
    // Reels are three calls, the same shape as Instagram's: Facebook re-encodes
    // the video, which takes longer than a request can be held open, so the
    // browser drives start -> poll -> finish itself.
    startFacebookReel: builder.mutation({
      query: (body) => ({
        url: "/facebook-publish/reel",
        method: "POST",
        body,
      }),
    }),
    getFacebookReelStatus: builder.query({
      query: (params) => ({
        url: "/facebook-publish/reel-status",
        params,
      }),
    }),
    finishFacebookReel: builder.mutation({
      query: (body) => ({
        url: "/facebook-publish/reel/finish",
        method: "POST",
        body,
      }),
      invalidatesTags: ["SocialMedia"],
    }),
    // Stories are their own surface, published from an unpublished photo/video.
    // A photo is ready the instant it exists; a video is polled the same way a
    // reel is, since it is the same underlying video node.
    startFacebookStory: builder.mutation({
      query: (body) => ({
        url: "/facebook-publish/story",
        method: "POST",
        body,
      }),
    }),
    getFacebookStoryStatus: builder.query({
      query: (params) => ({
        url: "/facebook-publish/story-status",
        params,
      }),
    }),
    finishFacebookStory: builder.mutation({
      query: (body) => ({
        url: "/facebook-publish/story/finish",
        method: "POST",
        body,
      }),
      invalidatesTags: ["SocialMedia"],
    }),
    // Stored on the same row Instagram scheduling uses (platform: 'facebook') and
    // replayed by the same cron, so getScheduledInstagramPosts /
    // cancelScheduledInstagramPost already cover Facebook rows too.
    scheduleFacebookPost: builder.mutation({
      query: (body) => ({
        url: "/facebook-publish/schedule",
        method: "POST",
        body,
      }),
      invalidatesTags: ["InstagramScheduled"],
    }),
  }),
});

export const {
  useLazyGetFacebookPublishEligibilityQuery,
  usePublishFacebookPostMutation,
  useStartFacebookReelMutation,
  useLazyGetFacebookReelStatusQuery,
  useFinishFacebookReelMutation,
  useStartFacebookStoryMutation,
  useLazyGetFacebookStoryStatusQuery,
  useFinishFacebookStoryMutation,
  useScheduleFacebookPostMutation,
} = facebookPublishApi;
