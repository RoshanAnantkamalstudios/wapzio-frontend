/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";
import { SubscriptionResponse, CreateSubscriptionResponse, CancelSubscriptionResponse } from "@/src/types/subscription";

export const subscriptionApi = baseApi.enhanceEndpoints({ addTagTypes: ["Subscription"] }).injectEndpoints({
  endpoints: (builder) => ({
    getUserSubscription: builder.query<SubscriptionResponse, void>({
      query: () => "/subscription/my-subscription",
      providesTags: ["Subscription"],
    }),
    createStripeSubscription: builder.mutation<CreateSubscriptionResponse, { plan_id: string }>({
      query: (body) => ({
        url: "/subscription/create-stripe",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Subscription"],
    }),
    createRazorpaySubscription: builder.mutation<CreateSubscriptionResponse, { plan_id: string }>({
      query: (body) => ({
        url: "/subscription/create-razorpay",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Subscription"],
    }),
    createManualSubscription: builder.mutation<CreateSubscriptionResponse, any>({
      query: (body) => ({
        url: "/subscription/create-manual",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Subscription"],
    }),
    createPayPalSubscription: builder.mutation<CreateSubscriptionResponse, { plan_id: string }>({
      query: (body) => ({
        url: "/subscription/create-paypal",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Subscription"],
    }),
    changePlanSubscription: builder.mutation<CreateSubscriptionResponse, { id: string; new_plan_id?: string; payment_method?: string; body?: FormData }>({
      query: ({ id, new_plan_id, payment_method, body }) => ({
        url: `/subscription/${id}/change-plan`,
        method: "POST",
        // A manual upgrade posts multipart FormData because it carries the payment
        // receipt (the route runs it through the 'receipts' uploader). Every other
        // path posts JSON, where payment_method matters for a trial upgrade: the
        // backend routes that first real purchase by the method chosen at checkout.
        body: body ?? { new_plan_id, ...(payment_method ? { payment_method } : {}) },
      }),
      invalidatesTags: ["Subscription"],
    }),
    createMidtransSubscription: builder.mutation<CreateSubscriptionResponse, { plan_id: string }>({
      query: (body) => ({
        url: "/subscription/create-midtrans",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Subscription"],
    }),
    createMollieSubscription: builder.mutation<CreateSubscriptionResponse, { plan_id: string }>({
      query: (body) => ({
        url: "/subscription/create-mollie",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Subscription"],
    }),
    cancelSubscription: builder.mutation<CancelSubscriptionResponse, { id: string | undefined; cancel_at_period_end: boolean }>({
      query: ({ id, cancel_at_period_end }) => ({
        url: `/subscription/${id}/cancel`,
        method: "POST",
        body: { cancel_at_period_end },
      }),
      invalidatesTags: ["Subscription"],
    }),
    getMyBillingHistory: builder.query<any, any>({
      query: (params) => ({
        url: "/subscription/my-billing-history",
        method: "GET",
        params,
      }),
      providesTags: ["Subscription"],
    }),
  }),
});

export const { useGetUserSubscriptionQuery, useCreateStripeSubscriptionMutation, useCreateRazorpaySubscriptionMutation, useCreateManualSubscriptionMutation, useCreatePayPalSubscriptionMutation, useCreateMidtransSubscriptionMutation, useCreateMollieSubscriptionMutation, useChangePlanSubscriptionMutation, useCancelSubscriptionMutation, useGetMyBillingHistoryQuery } = subscriptionApi;
