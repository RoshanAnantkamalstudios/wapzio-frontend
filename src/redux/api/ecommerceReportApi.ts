import type { EcommerceReportResponse, ReportQuery } from "@/src/types/ecommerce";

import { baseApi } from "./baseApi";

/** Shared with the CSV download, so the export always matches what is on screen. */
export const reportQueryString = (params: ReportQuery = {}) => {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  });

  const query = search.toString();
  return query ? `?${query}` : "";
};

export const ecommerceReportApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["EcommerceReport"] })
  .injectEndpoints({
    endpoints: (builder) => ({

      // One call for every panel on the page. The filter row scopes all of
      // them, and separate calls could land either side of a new cart.
      getEcommerceReport: builder.query<EcommerceReportResponse, ReportQuery | void>({
        query: (params) => `/ecommerce/reports${reportQueryString(params || {})}`,
        providesTags: ["EcommerceReport"],
      }),

    }),
  });

export const { useGetEcommerceReportQuery } = ecommerceReportApi;
