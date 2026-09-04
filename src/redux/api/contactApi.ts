import { baseApi } from "./baseApi";

export const contactApi = baseApi.enhanceEndpoints({ addTagTypes: ["Contact"] }).injectEndpoints({
  endpoints: (builder) => ({
    getContact: builder.query({
      query: (params) => {
        console.log("getContact query params:", params);
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append("page", params.page.toString());
        if (params.limit) queryParams.append("limit", params.limit.toString());
        if (params.search) queryParams.append("search", params.search);
        if (params.sort_by) queryParams.append("sort_by", params.sort_by);
        if (params.sort_order) queryParams.append("sort_order", params.sort_order);
        if (params.is_unsubscribed !== undefined) queryParams.append("is_unsubscribed", params.is_unsubscribed.toString());
        if (params.source) queryParams.append("source", params.source);
        if (params.platform) queryParams.append("platform", params.platform);
        // Instagram and Facebook only deliver inside the 24h window that opens when
        // the contact messages first, so callers targeting those platforms need to
        // ask for the same subset the send path will accept.
        if (params.active_24h !== undefined) queryParams.append("active_24h", params.active_24h.toString());

        return `/contacts?${queryParams.toString()}`;
      },
      providesTags: ["Contact"],
    }),
    getContactsById: builder.query({
      query: (id) => `/contacts/${id}`,
      providesTags: (result, error, id) => [{ type: "Contact", id }],
    }),
    createContact: builder.mutation<{ success: boolean; message: string; quarantined?: boolean; data?: unknown }, Record<string, unknown>>({
      query: (data) => ({
        url: "/contacts",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Contact"],
    }),
    updateContact: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/contacts/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => ["Contact", { type: "Contact", id }],
    }),
    // Separate from updateContact: consent is a compliance record, written through its
    // own endpoint so every change is logged with a source.
    updateContactConsent: builder.mutation({
      query: ({ id, marketing_optin_status }) => ({
        url: `/contacts/${id}/consent`,
        method: "PUT",
        body: { marketing_optin_status },
      }),
      invalidatesTags: (result, error, { id }) => ["Contact", { type: "Contact", id }],
    }),
    deleteContact: builder.mutation({
      query: (ids) => ({
        url: `/contacts`,
        method: "DELETE",
        body: { ids: ids },
      }),
      invalidatesTags: ["Contact", "Chats"],
    }),
    exportContacts: builder.mutation<{ success: boolean; message: string }, void>({
      query: () => ({
        url: "/contacts/export",
        method: "POST",
      }),
    }),
    importContacts: builder.mutation<{ success: boolean; message: string; jobId?: string; quarantined?: boolean; data?: { imported: number; failed: number } }, FormData>({
      query: (formData) => ({
        url: "/contacts/import",
        method: "POST",
        body: formData,
        formData: true,
      }),
    }),
    contactInquiries: builder.mutation({
      query: (data) => ({
        url: "/inquiry",
        method: "POST",
        body: data,
      }),
    }),
    getContactFunnels: builder.query({
      query: () => `/contacts/funnels`,
    }),
    getContactKanbanStatus: builder.query({
      query: (id) => `/contacts/${id}/funnel-status`,
    }),
    handleContactKanbanAction: builder.mutation({
      query: (data) => ({
        url: `/contacts/funnel/action`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Contact"],
    }),
  }),
});

export const { useCreateContactMutation, useDeleteContactMutation, useGetContactQuery, useGetContactsByIdQuery, useUpdateContactMutation, useUpdateContactConsentMutation, useExportContactsMutation, useImportContactsMutation, useContactInquiriesMutation, useGetContactFunnelsQuery, useGetContactKanbanStatusQuery, useHandleContactKanbanActionMutation } = contactApi;
