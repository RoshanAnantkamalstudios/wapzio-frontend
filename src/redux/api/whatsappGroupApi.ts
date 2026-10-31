/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "./baseApi";

export interface GroupParticipant {
  wa_id: string;
  name?: string | null;
  is_admin?: boolean;
  joined_at?: string;
}

export interface WhatsappGroup {
  _id: string;
  group_id: string;
  subject: string;
  description?: string | null;
  join_approval_mode: boolean;
  invite_link?: string | null;
  participants: GroupParticipant[];
  participant_count?: number;
  seats_left?: number;
  max_participants: number;
  status: "active" | "deleted" | "unknown";
  createdAt?: string;
}

export interface GroupEligibility {
  eligible: boolean;
  phone_number: string;
  oba_status?: string | null;
  checked_at?: string | null;
  max_participants: number;
  reason?: string | null;
}

type Ok<T> = { success: boolean; message?: string; data: T };

export const whatsappGroupApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["WhatsappGroup", "WhatsappGroupEligibility"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // Asked before the screen draws: "not eligible" is the normal state for
      // most tenants, so it is a verdict to render, not an error to swallow.
      getGroupEligibility: builder.query<Ok<GroupEligibility>, { refresh?: boolean } | void>({
        query: (args) => ({
          url: "/whatsapp/groups/eligibility",
          params: args && (args as any).refresh ? { refresh: "true" } : undefined,
        }),
        providesTags: ["WhatsappGroupEligibility"],
      }),

      getWhatsappGroups: builder.query<Ok<WhatsappGroup[]>, void>({
        query: () => ({ url: "/whatsapp/groups" }),
        providesTags: ["WhatsappGroup"],
      }),

      getWhatsappGroup: builder.query<Ok<WhatsappGroup>, string>({
        query: (id) => ({ url: `/whatsapp/groups/${id}` }),
        providesTags: (r, e, id) => [{ type: "WhatsappGroup", id }],
      }),

      createWhatsappGroup: builder.mutation<Ok<WhatsappGroup>, { subject: string; description?: string; join_approval_mode?: boolean }>({
        query: (body) => ({ url: "/whatsapp/groups", method: "POST", body }),
        invalidatesTags: ["WhatsappGroup"],
      }),

      updateWhatsappGroup: builder.mutation<Ok<WhatsappGroup>, { id: string; subject?: string; description?: string }>({
        query: ({ id, ...body }) => ({ url: `/whatsapp/groups/${id}`, method: "PUT", body }),
        invalidatesTags: (r, e, { id }) => [{ type: "WhatsappGroup", id }, "WhatsappGroup"],
      }),

      deleteWhatsappGroup: builder.mutation<{ success: boolean; message: string }, string>({
        query: (id) => ({ url: `/whatsapp/groups/${id}`, method: "DELETE" }),
        invalidatesTags: ["WhatsappGroup"],
      }),

      getGroupInviteLink: builder.query<Ok<{ invite_link: string | null }>, string>({
        query: (id) => ({ url: `/whatsapp/groups/${id}/invite-link` }),
      }),

      // Resetting locks out everyone holding the old link — the only way to
      // withdraw an invitation that has not been accepted yet.
      resetGroupInviteLink: builder.mutation<Ok<{ invite_link: string | null }>, string>({
        query: (id) => ({ url: `/whatsapp/groups/${id}/invite-link/reset`, method: "POST" }),
        invalidatesTags: (r, e, id) => [{ type: "WhatsappGroup", id }],
      }),

      getGroupJoinRequests: builder.query<Ok<any[]>, string>({
        query: (id) => ({ url: `/whatsapp/groups/${id}/join-requests` }),
        providesTags: (r, e, id) => [{ type: "WhatsappGroup", id }],
      }),

      decideGroupJoinRequests: builder.mutation<{ success: boolean; message: string }, { id: string; wa_ids: string[]; approve: boolean }>({
        query: ({ id, ...body }) => ({ url: `/whatsapp/groups/${id}/join-requests`, method: "POST", body }),
        invalidatesTags: (r, e, { id }) => [{ type: "WhatsappGroup", id }, "WhatsappGroup"],
      }),

      removeGroupParticipants: builder.mutation<Ok<WhatsappGroup>, { id: string; wa_ids: string[] }>({
        query: ({ id, ...body }) => ({ url: `/whatsapp/groups/${id}/participants`, method: "DELETE", body }),
        invalidatesTags: (r, e, { id }) => [{ type: "WhatsappGroup", id }, "WhatsappGroup"],
      }),

      sendGroupMessage: builder.mutation<Ok<any>, { id: string; type: string; [key: string]: any }>({
        query: ({ id, ...body }) => ({ url: `/whatsapp/groups/${id}/messages`, method: "POST", body }),
      }),
    }),
  });

export const {
  useGetGroupEligibilityQuery,
  useGetWhatsappGroupsQuery,
  useGetWhatsappGroupQuery,
  useCreateWhatsappGroupMutation,
  useUpdateWhatsappGroupMutation,
  useDeleteWhatsappGroupMutation,
  useGetGroupInviteLinkQuery,
  useResetGroupInviteLinkMutation,
  useGetGroupJoinRequestsQuery,
  useDecideGroupJoinRequestsMutation,
  useRemoveGroupParticipantsMutation,
  useSendGroupMessageMutation,
} = whatsappGroupApi;
