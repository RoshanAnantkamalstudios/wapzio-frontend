/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";
import type { OrderDesk, OrderWindow } from "@/src/types/orderDesk";

type DeskResponse = { success: boolean; message?: string; data: OrderDesk };

export const orderDeskApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["Order", "OrderDesk"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getOrderDetail: builder.query<DeskResponse, string>({
        query: (orderId) => `/orders/${orderId}/detail`,
        providesTags: (result, error, orderId) => [{ type: "OrderDesk", id: orderId }],
      }),

      getOrderWindow: builder.query<{ success: boolean; data: OrderWindow }, string>({
        query: (orderId) => `/orders/${orderId}/window`,
      }),

      updateOrderPayment: builder.mutation<DeskResponse, { orderId: string; data: any }>({
        query: ({ orderId, data }) => ({ url: `/orders/${orderId}/payment`, method: "PUT", body: data }),
        invalidatesTags: (r, e, { orderId }) => [{ type: "OrderDesk", id: orderId }, "Order"],
      }),

      updateOrderShipping: builder.mutation<DeskResponse, { orderId: string; data: any }>({
        query: ({ orderId, data }) => ({ url: `/orders/${orderId}/shipping`, method: "PUT", body: data }),
        invalidatesTags: (r, e, { orderId }) => [{ type: "OrderDesk", id: orderId }, "Order"],
      }),

      updateOrderPricing: builder.mutation<DeskResponse, { orderId: string; data: any }>({
        query: ({ orderId, data }) => ({ url: `/orders/${orderId}/pricing`, method: "PUT", body: data }),
        invalidatesTags: (r, e, { orderId }) => [{ type: "OrderDesk", id: orderId }, "Order"],
      }),

      updateOrderNote: builder.mutation<DeskResponse, { orderId: string; order_note: string }>({
        query: ({ orderId, order_note }) => ({ url: `/orders/${orderId}/note`, method: "PUT", body: { order_note } }),
        invalidatesTags: (r, e, { orderId }) => [{ type: "OrderDesk", id: orderId }],
      }),

      updateOrderCustomer: builder.mutation<DeskResponse, { orderId: string; data: any }>({
        query: ({ orderId, data }) => ({ url: `/orders/${orderId}/customer`, method: "PUT", body: data }),
        invalidatesTags: (r, e, { orderId }) => [{ type: "OrderDesk", id: orderId }, "Order"],
      }),

      addOrderItem: builder.mutation<DeskResponse, { orderId: string; product_retailer_id: string; quantity?: number }>({
        query: ({ orderId, ...body }) => ({ url: `/orders/${orderId}/items`, method: "POST", body }),
        invalidatesTags: (r, e, { orderId }) => [{ type: "OrderDesk", id: orderId }, "Order"],
      }),

      updateOrderItem: builder.mutation<DeskResponse, { orderId: string; itemId: string; quantity?: number; price?: number }>({
        query: ({ orderId, itemId, ...body }) => ({ url: `/orders/${orderId}/items/${itemId}`, method: "PUT", body }),
        invalidatesTags: (r, e, { orderId }) => [{ type: "OrderDesk", id: orderId }, "Order"],
      }),

      deleteOrderItem: builder.mutation<DeskResponse, { orderId: string; itemId: string }>({
        query: ({ orderId, itemId }) => ({ url: `/orders/${orderId}/items/${itemId}`, method: "DELETE" }),
        invalidatesTags: (r, e, { orderId }) => [{ type: "OrderDesk", id: orderId }, "Order"],
      }),

      cancelOrder: builder.mutation<DeskResponse, { orderId: string; cancel_reason: string; notify_customer?: boolean }>({
        query: ({ orderId, ...body }) => ({ url: `/orders/${orderId}/cancel`, method: "POST", body }),
        invalidatesTags: (r, e, { orderId }) => [{ type: "OrderDesk", id: orderId }, "Order"],
      }),

      sendOrderSummary: builder.mutation<{ success: boolean; message: string; data: any }, string>({
        query: (orderId) => ({ url: `/orders/${orderId}/send-summary`, method: "POST" }),
      }),

      sendOrderTemplate: builder.mutation<{ success: boolean; message: string; data: any }, string>({
        query: (orderId) => ({ url: `/orders/${orderId}/send-template`, method: "POST" }),
      }),
    }),
  });

export const {
  useGetOrderDetailQuery,
  useGetOrderWindowQuery,
  useUpdateOrderPaymentMutation,
  useUpdateOrderShippingMutation,
  useUpdateOrderPricingMutation,
  useUpdateOrderNoteMutation,
  useUpdateOrderCustomerMutation,
  useAddOrderItemMutation,
  useUpdateOrderItemMutation,
  useDeleteOrderItemMutation,
  useCancelOrderMutation,
  useSendOrderSummaryMutation,
  useSendOrderTemplateMutation,
} = orderDeskApi;
