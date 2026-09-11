import type {
  CartDetailResponse,
  CartListResponse,
  CartSummaryResponse,
  StoreGenericResponse,
} from "@/src/types/ecommerce";

import { baseApi } from "./baseApi";

export interface CartQuery {
  page?: number;
  limit?: number;
  store_id?: string;
  status?: string;
  has_phone?: string;
  search?: string;
  from?: string;
  to?: string;
}

const toQueryString = (params: CartQuery = {}) => {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  });

  const query = search.toString();
  return query ? `?${query}` : "";
};

export const abandonedCartApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["AbandonedCarts"] })
  .injectEndpoints({
    endpoints: (builder) => ({

      getAbandonedCarts: builder.query<CartListResponse, CartQuery | void>({
        query: (params) => `/ecommerce/carts${toQueryString(params || {})}`,
        providesTags: ["AbandonedCarts"],
      }),

      // Same filters as the list: the strip has to describe the filtered set,
      // not the whole account, or the two disagree on screen.
      getCartSummary: builder.query<CartSummaryResponse, CartQuery | void>({
        query: (params) => {
          const { page: _page, limit: _limit, ...filters } = params || {};
          return `/ecommerce/carts/summary${toQueryString(filters)}`;
        },
        providesTags: ["AbandonedCarts"],
      }),

      getAbandonedCart: builder.query<CartDetailResponse, string>({
        query: (id) => `/ecommerce/carts/${id}`,
        providesTags: ["AbandonedCarts"],
      }),

      deleteAbandonedCart: builder.mutation<StoreGenericResponse, string>({
        query: (id) => ({
          url: `/ecommerce/carts/${id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["AbandonedCarts"],
      }),

    }),
  });

export const {
  useGetAbandonedCartsQuery,
  useGetCartSummaryQuery,
  useGetAbandonedCartQuery,
  useDeleteAbandonedCartMutation,
} = abandonedCartApi;
