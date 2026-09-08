import { baseApi } from "./baseApi";

export type CompetitorReportStatus = "pending" | "scraping" | "analyzing" | "completed" | "failed";
export type CompetitorAdFormat = "image" | "video" | "carousel";
export type CompetitorAdStatus = "active" | "inactive";
export type MessageMatch = "HIGH" | "MEDIUM" | "LOW";

export interface CompetitorStats {
  total_ads: number;
  active_ads: number;
  inactive_ads: number;
  video_ads: number;
  image_ads: number;
  carousel_ads: number;
  new_ads: number;
  long_running_ads: number;
  last_scanned_at: string | null;
}

export interface ExecutiveSummary {
  what_theyre_doing: string;
  why_it_works: string;
  top_strategy: string;
  top_offer: string;
  top_hook: string;
  top_cta: string;
  top_creative_format: string;
}

export interface AudienceAnalysis {
  primary_audience?: string;
  secondary_audience?: string;
  business_type?: string;
  pain_points?: string[];
  desired_outcome?: string;
  buying_intent?: string;
}

export interface Opportunity {
  competitor_pattern: string;
  opportunity: string;
}

export interface RecommendedAdIdea {
  ad_name: string;
  hook: string;
  primary_text: string;
  headline: string;
  cta: string;
  format: string;
  target_audience: string;
  offer: string;
  reason: string;
}

export interface ActionPlanDay {
  day: number;
  tasks: string[];
}

export interface LandingPageAnalysis {
  url: string;
  ad_ids: string[];
  scraped_text_excerpt: string;
  message_match: MessageMatch;
  reasoning: string;
}

export interface CtaFrequencyEntry {
  cta_text: string;
  count: number;
  cta_type: string;
  friction: "high" | "medium" | "low" | "unknown";
}

export interface TopHookEntry {
  hook_type: string;
  count: number;
  ad_ids: string[];
  example_hook: string;
}

export interface TopOfferEntry {
  offer: string;
  count: number;
  ad_ids: string[];
}

export interface TopPersuasionEntry {
  technique: string;
  count: number;
  ad_ids: string[];
  example_copy: string;
}

export interface TopCreativePatternEntry {
  pattern: string;
  count: number;
  ad_ids: string[];
}

export interface CampaignTimelineEntry {
  ad_id: string;
  start_date: string;
  cta_text: string;
  format: CompetitorAdFormat;
  is_new: boolean;
}

export interface CompetitiveIntelligence {
  cta_frequency: CtaFrequencyEntry[];
  top_hooks: TopHookEntry[];
  top_offers: TopOfferEntry[];
  top_persuasion: TopPersuasionEntry[];
  top_creative_patterns: TopCreativePatternEntry[];
  campaign_timeline: CampaignTimelineEntry[];
  summary_facts?: Record<string, unknown>;
}

export interface CompetitorReport {
  _id: string;
  competitor_name: string;
  facebook_page_url: string;
  website_url?: string;
  status: CompetitorReportStatus;
  error_message?: string;
  stats: CompetitorStats;
  executive_summary?: ExecutiveSummary;
  competitive_intelligence?: CompetitiveIntelligence | null;
  audience_analysis?: AudienceAnalysis | null;
  opportunities?: Opportunity[];
  recommended_ad_ideas?: RecommendedAdIdea[];
  action_plan?: ActionPlanDay[];
  landing_pages?: LandingPageAnalysis[];
  analysis_version?: string;
  model_used?: string;
  analyzed_at?: string | null;
  created_at: string;
}

export interface CompetitorAdImage {
  original_url: string;
  resized_url: string;
}

export interface CompetitorAdVideo {
  hd_url: string | null;
  sd_url: string | null;
  preview_image_url: string;
}

export interface CompetitorAdCard {
  title: string;
  body: string;
  link_url: string;
  cta_text: string;
  original_url: string;
  resized_url: string;
  video_hd_url: string | null;
  video_sd_url: string | null;
  video_preview_image_url: string;
}

export interface CompetitorAdAnalysisData {
  hook: string;
  hook_type: string;
  core_message: string;
  target_audience: string;
  pain_point: string;
  usp: string;
  offer: string;
  persuasion_techniques: string[];
  emotional_trigger: string;
  creative_strategy: string;
  funnel_stage: string;
  scores: {
    hook_strength: number;
    offer_strength: number;
    cta_strength: number;
    creative_strength: number;
    persuasion: number;
    overall: number;
  };
  analyzed_at?: string;
  analysis_version?: string;
  model_used?: string;
}

export interface CompetitorAd {
  _id: string;
  report_id: string;
  ad_archive_id: string;
  page_id: string;
  page_name: string;
  platform: string[];
  status: CompetitorAdStatus;
  format: CompetitorAdFormat;
  creative: {
    images: CompetitorAdImage[];
    videos: CompetitorAdVideo[];
    cards: CompetitorAdCard[];
  };
  thumbnail_url: string;
  primary_text: string;
  headline: string;
  description: string;
  caption: string;
  cta_text: string;
  cta_type: string;
  landing_page_url: string;
  ad_library_url: string;
  start_date: string | null;
  end_date: string | null;
  is_new: boolean;
  active_duration_days: number;
  // Meta's own "N ads use this creative and text" grouping count.
  collation_count: number;
  content_hash: string;
  duplicate_of_ad_id: string | null;
  analysis: CompetitorAdAnalysisData | null;
}

export interface CreateCompetitorReportPayload {
  competitor_name: string;
  facebook_page_url: string;
  website_url?: string;
}

export const competitorAnalysisApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["CompetitorReport", "CompetitorAd"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getCompetitorReports: builder.query<
        { success: boolean; data: { reports: CompetitorReport[]; pagination: { currentPage: number; totalPages: number; totalItems: number } } },
        { page?: number; limit?: number } | void
      >({
        query: (params) => ({ url: "/competitor-analysis", params: params || undefined }),
        providesTags: ["CompetitorReport"],
      }),
      getCompetitorReport: builder.query<{ success: boolean; data: CompetitorReport }, string>({
        query: (id) => `/competitor-analysis/${id}`,
        providesTags: (_result, _error, id) => [{ type: "CompetitorReport", id }],
      }),
      getCompetitorAds: builder.query<{ success: boolean; data: { ads: CompetitorAd[] } }, string>({
        query: (id) => `/competitor-analysis/${id}/ads`,
        providesTags: (_result, _error, id) => [{ type: "CompetitorAd", id }],
      }),
      createCompetitorReport: builder.mutation<
        { success: boolean; message: string; data: CompetitorReport },
        CreateCompetitorReportPayload
      >({
        query: (body) => ({ url: "/competitor-analysis", method: "POST", body }),
        invalidatesTags: ["CompetitorReport"],
      }),
      reanalyzeCompetitorReport: builder.mutation<{ success: boolean; message: string; data: CompetitorReport }, string>({
        query: (id) => ({ url: `/competitor-analysis/${id}/reanalyze`, method: "POST" }),
        invalidatesTags: (_result, _error, id) => [{ type: "CompetitorReport", id }, { type: "CompetitorAd", id }],
      }),
      deleteCompetitorReport: builder.mutation<{ success: boolean; message: string }, string>({
        query: (id) => ({ url: `/competitor-analysis/${id}`, method: "DELETE" }),
        invalidatesTags: ["CompetitorReport"],
      }),
    }),
  });

export const {
  useGetCompetitorReportsQuery,
  useGetCompetitorReportQuery,
  useGetCompetitorAdsQuery,
  useCreateCompetitorReportMutation,
  useReanalyzeCompetitorReportMutation,
  useDeleteCompetitorReportMutation,
} = competitorAnalysisApi;
