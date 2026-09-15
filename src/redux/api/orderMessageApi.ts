import type {
  OrderMessageFlow,
  OrderMessageFlowResponse,
  StoreGenericResponse,
  StoreOrderListResponse,
} from "@/src/types/ecommerce";

import { baseApi } from "./baseApi";

export type OrderMessageFlowUpdate = Partial<Pick<OrderMessageFlow, "events" | "cod" | "feedback">>;

export const orderMessageApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["OrderMessageFlow", "StoreOrders"] })
  .injectEndpoints({
    endpoints: (builder) => ({

      getOrderMessageFlow: builder.query<OrderMessageFlowResponse, string>({
        query: (storeId) => `/ecommerce/order-messages/${storeId}`,
        providesTags: ["OrderMessageFlow"],
      }),

      updateOrderMessageFlow: builder.mutation<
        { success: boolean; data: { flow: OrderMessageFlow } },
        { storeId: string; body: OrderMessageFlowUpdate }
      >({
        query: ({ storeId, body }) => ({
          url: `/ecommerce/order-messages/${storeId}`,
          method: "PUT",
          body,
        }),
        invalidatesTags: ["OrderMessageFlow"],
      }),

      sendOrderMessageTest: builder.mutation<StoreGenericResponse, { storeId: string; phone: string; event: string }>({
        query: ({ storeId, ...body }) => ({
          url: `/ecommerce/order-messages/${storeId}/test-send`,
          method: "POST",
          body,
        }),
      }),

      getStoreOrders: builder.query<StoreOrderListResponse, { store_id?: string } | void>({
        query: (params) => {
          const storeId = params && "store_id" in params ? params.store_id : undefined;
          return storeId ? `/ecommerce/order-messages/orders?store_id=${storeId}` : "/ecommerce/order-messages/orders";
        },
        providesTags: ["StoreOrders"],
      }),

    }),
  });

export const {
  useGetOrderMessageFlowQuery,
  useUpdateOrderMessageFlowMutation,
  useSendOrderMessageTestMutation,
  useGetStoreOrdersQuery,
} = orderMessageApi;
