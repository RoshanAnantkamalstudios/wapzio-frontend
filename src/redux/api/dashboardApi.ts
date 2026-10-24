import { baseApi } from "./baseApi";
import type {
  DashboardData,
  DashboardCounts,
  ContactYearlyEntry,
  WeeklyMessageEntry,
  CampaignStatistics,
  CatalogData,
  MostUsedTemplate,
  TemplateInsights,
  TodayActionsResponse,
} from "@/src/types/dashboard";

// Re-export for backward compatibility
export type {
  DashboardData,
  DashboardCounts,
  ContactYearlyEntry,
  WeeklyMessageEntry,
  CampaignStatistics,
  CatalogData,
  MostUsedTemplate,
  TemplateInsights,
};

export const dashboardApi = baseApi.enhanceEndpoints({ addTagTypes: ["Dashboard"] }).injectEndpoints({
  endpoints: (builder) => ({
    getDashboard: builder.query<{ success: boolean; data: DashboardData }, { dateRange?: string; startDate?: string; endDate?: string; workspace_id?: string } | void>({
      query: (params) => ({
        url: "/dashboard",
        params: params || {},
      }),
      providesTags: ["Dashboard"],
    }),

    /**
     * The short "do this today" list. Its own request so six counts can never
     * slow down or break the dashboard everything else on the page depends on.
     */
    getTodayActions: builder.query<TodayActionsResponse, void>({
      query: () => ({ url: "/dashboard/today" }),
      providesTags: ["Dashboard"],
    }),
  }),
});

export const { useGetDashboardQuery, useGetTodayActionsQuery } = dashboardApi;
