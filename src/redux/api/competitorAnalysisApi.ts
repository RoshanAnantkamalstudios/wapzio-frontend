import { baseApi } from "./baseApi";

export type CompetitorSourceType = "facebook_ads" | "website";
export type CompetitorReportStatus = "pending" | "scraping" | "summarizing" | "completed" | "failed";

export interface CompetitorReport {
  _id: string;
  competitor_name: string;
  source_type: CompetitorSourceType;
  source_url: string;
  status: CompetitorReportStatus;
  error_message?: string;
  summary?: string;
  suggestions?: string[];
  created_at: string;
}

export interface CreateCompetitorReportPayload {
  competitor_name: string;
  source_type: CompetitorSourceType;
  source_url: string;
}

export const competitorAnalysisApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["CompetitorReport"] })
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
      createCompetitorReport: builder.mutation<
        { success: boolean; message: string; data: CompetitorReport },
        CreateCompetitorReportPayload
      >({
        query: (body) => ({ url: "/competitor-analysis", method: "POST", body }),
        invalidatesTags: ["CompetitorReport"],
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
  useCreateCompetitorReportMutation,
  useDeleteCompetitorReportMutation,
} = competitorAnalysisApi;
