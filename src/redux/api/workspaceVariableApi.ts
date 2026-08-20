import { baseApi } from "./baseApi";

export type WorkspaceVariable = {
  _id: string;
  key: string;
  value: string | null;
  is_secret: boolean;
  has_value: boolean;
  description: string;
  workspace_id: string | null;
  scope: "workspace" | "account";
  created_at: string;
  updated_at: string;
};

export const workspaceVariableApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["WorkspaceVariables"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getWorkspaceVariables: builder.query({
        query: (params: { search?: string; include_account?: boolean } | void) => {
          const queryParams = new URLSearchParams();
          if (params && params.search) queryParams.append("search", params.search);
          if (params && params.include_account === false) queryParams.append("include_account", "false");
          const queryString = queryParams.toString();
          return `/workspace-variables${queryString ? `?${queryString}` : ""}`;
        },
        providesTags: ["WorkspaceVariables"],
      }),
      createWorkspaceVariable: builder.mutation({
        query: (body) => ({
          url: "/workspace-variables",
          method: "POST",
          body,
        }),
        invalidatesTags: ["WorkspaceVariables"],
      }),
      updateWorkspaceVariable: builder.mutation({
        query: ({ id, ...body }) => ({
          url: `/workspace-variables/${id}`,
          method: "PUT",
          body,
        }),
        invalidatesTags: ["WorkspaceVariables"],
      }),
      deleteWorkspaceVariable: builder.mutation({
        query: (id: string) => ({
          url: `/workspace-variables/${id}`,
          method: "DELETE",
        }),
        invalidatesTags: ["WorkspaceVariables"],
      }),
    }),
  });

export const {
  useGetWorkspaceVariablesQuery,
  useCreateWorkspaceVariableMutation,
  useUpdateWorkspaceVariableMutation,
  useDeleteWorkspaceVariableMutation,
} = workspaceVariableApi;
