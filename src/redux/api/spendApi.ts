import { baseApi } from "./baseApi";

export interface SpendCategory {
  category: string;
  cost: number;
  volume: number;
  free_volume?: number;
  billable_volume?: number;
}

export interface SpendDay {
  date: string;
  cost: number;
  volume: number;
}

export interface SpendSummary {
  total_cost: number;
  total_volume: number;
  free_volume?: number;
  free_service_volume: number;
  currency: string | null;
  last_synced_at: string | null;
  source: string | null;
  billing_hub_url?: string | null;
  by_category: SpendCategory[];
  by_day: SpendDay[];
}

export const spendApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["Spend"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getSpend: builder.query<{ success: boolean; data: SpendSummary }, { from?: string; to?: string } | void>({
        query: (params) => ({
          url: "/spend",
          params: params || undefined,
        }),
        providesTags: ["Spend"],
      }),
      refreshSpend: builder.mutation<{ success: boolean }, void>({
        query: () => ({
          url: "/spend/refresh",
          method: "POST",
        }),
        invalidatesTags: ["Spend"],
      }),
      getSpendEstimate: builder.query<
        { success: boolean; data: { estimated_cost: number; unit_price: number; currency: string } },
        { category: string; recipients: number; country_code?: string }
      >({
        query: (params) => ({
          url: "/spend/estimate",
          params,
        }),
      }),
    }),
  });

export const { useGetSpendQuery, useRefreshSpendMutation, useLazyGetSpendEstimateQuery } = spendApi;
