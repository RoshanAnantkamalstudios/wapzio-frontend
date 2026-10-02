import { baseApi } from "./baseApi";

export interface OutstandingDocument {
  document_key: string;
  title: string;
  version: string;
  body_sha256: string;
  is_material_change?: boolean;
  change_summary?: string;
  effective_from?: string;
}

export interface PrivacyOverview {
  acceptances: {
    total: number;
    last_accepted_at: string | null;
    outstanding: OutstandingDocument[];
  };
  current_documents: {
    document_key: string;
    title: string;
    version: string;
    body_sha256: string;
    effective_from: string;
  }[];
  audience: {
    contacts: number;
    consent_records: number;
    consent_active: number;
    suppressed: number;
    coverage_percent: number | null;
  };
  last_campaign_check: {
    evaluated_at: string;
    campaign_name: string | null;
    outcome: string;
    audience_total: number;
    audience_final: number;
    audience_suppressed: number;
  } | null;
  data_use_version: string;
}

export interface AcceptanceRow {
  _id: string;
  acceptance_uid: string;
  document_key: string;
  document_version: string;
  document_title: string | null;
  document_sha256: string;
  accepted_at: string;
  acceptance_method: string;
  source_screen: string | null;
  ip_address: string | null;
  user_email: string | null;
  is_reacceptance: boolean;
  migrated_from: string | null;
  legal_document_id: string | null;
}

export interface ConsentRow {
  _id: string;
  seq: number | null;
  consent_uid: string;
  identifier: string;
  purpose: string;
  channel: string;
  source_type: string;
  source_reference: string | null;
  collected_at: string | null;
  recorded_at: string;
  declared_by_email: string | null;
  declared_by_name: string | null;
  status: string;
  withdrawn_at: string | null;
  withdrawal_source: string | null;
}

export interface SuppressionRow {
  _id: string;
  seq: number | null;
  identifier: string;
  reason: string;
  reason_detail: string | null;
  suppressed_at: string;
  suppressed_by: string;
  is_active: boolean;
  released_at: string | null;
  release_reason: string | null;
  is_global: boolean;
  releasable: boolean;
}

export interface ComplianceCheckRow {
  _id: string;
  seq: number | null;
  snapshot_uid: string;
  campaign_name: string | null;
  evaluated_at: string;
  evaluated_by_email: string | null;
  audience_total: number;
  audience_final: number;
  audience_suppressed: number;
  audience_opted_out: number;
  outcome: string;
  block_reason: string | null;
  client_affirmation: boolean;
  client_affirmation_text: string | null;
  template_name: string | null;
  template_category: string | null;
  checks: { name: string; result: string; detail: string | null }[];
}

export interface DataUseItem {
  key: string;
  title: string;
  data: string;
  purpose: string;
}

export interface MyDataResponse {
  success: boolean;
  data: {
    account: Record<string, unknown>;
    data_use: { version: string; items: DataUseItem[]; sharing: string[]; rights: string[]; retention: string };
    sharing: string[];
    rights: string[];
    retention: string | null;
    grievance_contact: { note: string; email: string | null };
  };
}

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  limit: number;
}

interface Paged<T> {
  success: boolean;
  data: { rows: T[]; pagination: Pagination };
}

interface ListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  source_type?: string;
  active?: string;
}

export const privacyApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["Privacy"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getPrivacyOverview: builder.query<{ success: boolean; data: PrivacyOverview }, void>({
        query: () => ({ url: "/privacy/overview" }),
        providesTags: [{ type: "Privacy", id: "OVERVIEW" }],
      }),

      acceptOutstanding: builder.mutation<
        { success: boolean; message: string; data: { accepted: { document_key: string; version: string; document_sha256: string; accepted_at: string }[] } },
        { document_keys?: string[]; source_screen?: string } | void
      >({
        query: (body) => ({ url: "/privacy/accept", method: "POST", body: body || {} }),
        // The banner, the acceptance list and the overview all move together.
        invalidatesTags: [
          { type: "Privacy", id: "OVERVIEW" },
          { type: "Privacy", id: "ACCEPTANCES" },
        ],
      }),

      getMyData: builder.query<MyDataResponse, void>({
        query: () => ({ url: "/privacy/my-data" }),
        providesTags: [{ type: "Privacy", id: "MY_DATA" }],
      }),

      // The caller's own marketing email consent (DPDP s.6(4): withdrawal as easy as giving).
      getMarketingConsent: builder.query<
        { success: boolean; data: { opted_in: boolean; consented_at: string | null; changed_at: string | null } },
        void
      >({
        query: () => ({ url: "/privacy/marketing" }),
        providesTags: [{ type: "Privacy", id: "MARKETING" }],
      }),

      setMarketingConsent: builder.mutation<
        { success: boolean; message: string; data: { opted_in: boolean; consented_at: string | null; changed_at: string | null } },
        { opted_in: boolean }
      >({
        query: (body) => ({ url: "/privacy/marketing", method: "PUT", body }),
        invalidatesTags: [{ type: "Privacy", id: "MARKETING" }],
      }),

      getMyAcceptances: builder.query<Paged<AcceptanceRow>, ListParams | void>({
        query: (params) => ({ url: "/privacy/acceptances", params: params || {} }),
        providesTags: [{ type: "Privacy", id: "ACCEPTANCES" }],
      }),

      getAcceptedDocument: builder.query<
        { success: boolean; data: { acceptance: AcceptanceRow; document: { title: string; version: string; body_html: string; body_sha256: string; hash_matches_acceptance: boolean } | null; note?: string } },
        string
      >({
        query: (id) => ({ url: `/privacy/acceptances/${id}/document` }),
      }),

      // Current published text of a document the tenant has NOT yet accepted —
      // for a blocking-acknowledgement screen, not the after-the-fact "what did
      // I agree to" read that getAcceptedDocument answers.
      getPublicDocument: builder.query<
        { success: boolean; data: { document_key: string; version: string; title: string; body_html: string; body_sha256: string; effective_from: string } },
        string
      >({
        query: (key) => ({ url: `/privacy/documents/${key}` }),
      }),

      // Records acceptance of a document NOT in REQUIRED_DOCUMENT_KEYS (the
      // Meta flow-down addendum, first) — acceptOutstanding above can't be
      // reused, it only ever walks the outstanding *required* list.
      acceptDocument: builder.mutation<
        { success: boolean; message: string; data: { document_key: string; version: string; document_sha256: string; accepted_at: string } },
        { key: string; source_screen?: string; source_url?: string }
      >({
        query: ({ key, source_screen, source_url }) => ({ url: `/privacy/documents/${key}/accept`, method: "POST", body: { source_screen, source_url } }),
        invalidatesTags: [
          { type: "Privacy", id: "OVERVIEW" },
          { type: "Privacy", id: "ACCEPTANCES" },
        ],
      }),

      getMyConsents: builder.query<Paged<ConsentRow>, ListParams | void>({
        query: (params) => ({ url: "/privacy/consents", params: params || {} }),
        providesTags: [{ type: "Privacy", id: "CONSENTS" }],
      }),

      getMySuppression: builder.query<Paged<SuppressionRow>, ListParams | void>({
        query: (params) => ({ url: "/privacy/suppression", params: params || {} }),
        providesTags: [{ type: "Privacy", id: "SUPPRESSION" }],
      }),

      getMyComplianceChecks: builder.query<Paged<ComplianceCheckRow>, ListParams | void>({
        query: (params) => ({ url: "/privacy/compliance-checks", params: params || {} }),
        providesTags: [{ type: "Privacy", id: "CHECKS" }],
      }),
    }),
  });

export const {
  useGetPrivacyOverviewQuery,
  useAcceptOutstandingMutation,
  useAcceptDocumentMutation,
  useGetMyDataQuery,
  useGetMarketingConsentQuery,
  useSetMarketingConsentMutation,
  useGetMyAcceptancesQuery,
  useGetAcceptedDocumentQuery,
  useGetPublicDocumentQuery,
  useGetMyConsentsQuery,
  useGetMySuppressionQuery,
  useGetMyComplianceChecksQuery,
} = privacyApi;
