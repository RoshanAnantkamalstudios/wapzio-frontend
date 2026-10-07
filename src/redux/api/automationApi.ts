import { baseApi } from "./baseApi";

export const automationApi = baseApi.enhanceEndpoints({ addTagTypes: ["AutomationFlow", "AutomationExecution"] }).injectEndpoints({
  endpoints: (builder) => ({
    getAutomationFlows: builder.query({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append("page", params.page.toString());
        if (params?.limit) queryParams.append("limit", params.limit.toString());
        if (params?.search) queryParams.append("search", params.search);
        if (params?.sort_by) queryParams.append("sort_by", params.sort_by);
        if (params?.sort_order) queryParams.append("sort_order", params.sort_order);
        if (params?.workspace_id) queryParams.append("workspace_id", params.workspace_id);
        if (params?.status) queryParams.append("status", params.status);
        if (params?.platform) queryParams.append("platform", params.platform);
        return {
          url: `/automation?${queryParams.toString()}`,
        };
      },
      providesTags: ["AutomationFlow"],
    }),
    getAutomationFlow: builder.query({
      query: (arg) => {
        const flowId = typeof arg === "string" ? arg : arg?.flowId;
        const workspace_id = typeof arg === "object" ? arg?.workspace_id : undefined;
        const queryParams = new URLSearchParams();
        if (workspace_id) queryParams.append("workspace_id", workspace_id);
        const qStr = queryParams.toString();
        return `/automation/${flowId}${qStr ? `?${qStr}` : ""}`;
      },
      providesTags: (result, error, arg) => {
        const flowId = typeof arg === "string" ? arg : arg?.flowId;
        return [{ type: "AutomationFlow", id: flowId }];
      },
    }),
    createAutomationFlow: builder.mutation({
      query: (body) => ({
        url: "/automation",
        method: "POST",
        body,
      }),
      invalidatesTags: ["AutomationFlow"],
    }),
    updateAutomationFlow: builder.mutation({
      query: ({ flowId, ...body }) => ({
        url: `/automation/${flowId}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (result, error, { flowId }) => [
        { type: "AutomationFlow", id: flowId },
        "AutomationFlow",
      ],
    }),
    deleteAutomationFlow: builder.mutation({
      query: (arg) => {
        const ids = Array.isArray(arg) ? arg : typeof arg === "object" ? arg.ids : [arg];
        const workspace_id = typeof arg === "object" ? arg.workspace_id : undefined;
        const queryParams = new URLSearchParams();
        if (workspace_id) queryParams.append("workspace_id", workspace_id);
        const qStr = queryParams.toString();
        return {
          url: `/automation/${Array.isArray(ids) ? ids.join(",") : ids}${qStr ? `?${qStr}` : ""}`,
          method: "DELETE",
          body: { ids: Array.isArray(ids) ? ids : [ids] },
        };
      },
      invalidatesTags: ["AutomationFlow"],
    }),
    toggleAutomationFlow: builder.mutation({
      query: ({ flowId, is_active, workspace_id }) => {
        const queryParams = new URLSearchParams();
        if (workspace_id) queryParams.append("workspace_id", workspace_id);
        const qStr = queryParams.toString();
        return {
          url: `/automation/${flowId}/toggle${qStr ? `?${qStr}` : ""}`,
          method: "PATCH",
          body: { is_active },
        };
      },
      invalidatesTags: (result, error, { flowId }) => [
        { type: "AutomationFlow", id: flowId },
        "AutomationFlow",
      ],
    }),
    togglePauseAutomationFlow: builder.mutation({
      query: ({ flowId, is_paused, workspace_id }) => {
        const queryParams = new URLSearchParams();
        if (workspace_id) queryParams.append("workspace_id", workspace_id);
        const qStr = queryParams.toString();
        return {
          url: `/automation/${flowId}/toggle-pause${qStr ? `?${qStr}` : ""}`,
          method: "PATCH",
          body: { is_paused },
        };
      },
      invalidatesTags: (result, error, { flowId }) => [
        { type: "AutomationFlow", id: flowId },
        "AutomationFlow",
      ],
    }),
    testAutomationFlow: builder.mutation({
      query: ({ flowId, test_data, unsaved_flow, workspace_id, test_language }) => {
        const queryParams = new URLSearchParams();
        if (workspace_id) queryParams.append("workspace_id", workspace_id);
        const qStr = queryParams.toString();
        return {
          url: `/automation/${flowId}/test${qStr ? `?${qStr}` : ""}`,
          method: "POST",
          // test_language is sent alongside test_data rather than inside it: the
          // server validates it against the tenant's enabled languages before it
          // can decide what any node resolves to, and test_data is passed through
          // to the engine untouched.
          body: { test_data, unsaved_flow, test_language },
        };
      },
    }),
    suggestAutomationFlow: builder.mutation({
      query: (body) => ({
        url: "/automation/suggest",
        method: "POST",
        body,
      }),
    }),
    // The POST above only starts the run; this reads it. Generating a flow far
    // outlives the 100 seconds Cloudflare allows a single request.
    getFlowSuggestion: builder.query({
      query: (jobId: string) => `/automation/suggest/${jobId}`,
    }),
    // Dry-runs a Dynamic List source from inside the builder. Read-only: it calls
    // the tenant's endpoint and maps the rows, but sends nothing to anyone.
    getAutomationExecutions: builder.query({
      query: ({ flowId, page = 1, limit = 10, status, workspace_id }: {
        flowId: string; page?: number; limit?: number; status?: string; workspace_id?: string | null;
      }) => {
        const queryParams = new URLSearchParams();
        queryParams.append("page", String(page));
        queryParams.append("limit", String(limit));
        if (status) queryParams.append("status", status);
        if (workspace_id) queryParams.append("workspace_id", workspace_id);
        return { url: `/automation/${flowId}/executions?${queryParams.toString()}` };
      },
      providesTags: ["AutomationExecution"],
    }),
    getAutomationExecution: builder.query({
      query: ({ executionId, workspace_id }: { executionId: string; workspace_id?: string | null }) => {
        const queryParams = new URLSearchParams();
        if (workspace_id) queryParams.append("workspace_id", workspace_id);
        const qStr = queryParams.toString();
        return `/automation/executions/${executionId}${qStr ? `?${qStr}` : ""}`;
      },
      providesTags: (result, error, arg) => [{ type: "AutomationExecution", id: arg?.executionId }],
    }),
    previewDynamicList: builder.mutation({
      query: (body) => ({
        url: "/automation/dynamic-list/preview",
        method: "POST",
        body,
      }),
    }),
    // Builder autosave. Deliberately outside the AutomationFlow tags: a draft
    // says nothing about what is published, and invalidating on every keystroke
    // would refetch the flow underneath the canvas being edited.
    getAutomationFlowDraft: builder.query({
      query: ({ flow_id, workspace_id }: { flow_id?: string | null; workspace_id?: string | null }) => {
        const queryParams = new URLSearchParams();
        if (flow_id) queryParams.append("flow_id", flow_id);
        if (workspace_id) queryParams.append("workspace_id", workspace_id);
        const qStr = queryParams.toString();
        return `/automation/drafts${qStr ? `?${qStr}` : ""}`;
      },
    }),
    saveAutomationFlowDraft: builder.mutation({
      query: (body) => ({
        url: "/automation/drafts",
        method: "PUT",
        body,
      }),
    }),
    deleteAutomationFlowDraft: builder.mutation({
      query: ({ flow_id, workspace_id }: { flow_id?: string | null; workspace_id?: string | null }) => {
        const queryParams = new URLSearchParams();
        if (flow_id) queryParams.append("flow_id", flow_id);
        if (workspace_id) queryParams.append("workspace_id", workspace_id);
        const qStr = queryParams.toString();
        return {
          url: `/automation/drafts${qStr ? `?${qStr}` : ""}`,
          method: "DELETE",
        };
      },
    }),
    cloneAutomationFlow: builder.mutation({
      query: ({ flowId, workspace_id }) => {
        const queryParams = new URLSearchParams();
        if (workspace_id) queryParams.append("workspace_id", workspace_id);
        const qStr = queryParams.toString();
        return {
          url: `/automation/${flowId}/clone${qStr ? `?${qStr}` : ""}`,
          method: "POST",
        };
      },
      invalidatesTags: ["AutomationFlow"],
    }),
  }),
});

export const {
  useGetAutomationFlowsQuery,
  useGetAutomationFlowQuery,
  useLazyGetAutomationFlowQuery,
  useCreateAutomationFlowMutation,
  useUpdateAutomationFlowMutation,
  useDeleteAutomationFlowMutation,
  useToggleAutomationFlowMutation,
  useTogglePauseAutomationFlowMutation,
  useTestAutomationFlowMutation,
  useSuggestAutomationFlowMutation,
  useLazyGetFlowSuggestionQuery,
  usePreviewDynamicListMutation,
  useGetAutomationFlowDraftQuery,
  useSaveAutomationFlowDraftMutation,
  useDeleteAutomationFlowDraftMutation,
  useGetAutomationExecutionsQuery,
  useGetAutomationExecutionQuery,
  useCloneAutomationFlowMutation,
} = automationApi;
