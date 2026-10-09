import { baseApi } from "./baseApi";

/**
 * Aadhaar eSign.
 *
 * The signing step lives in ONBOARDING, not sign-up. `config`, `start` and
 * `status` are nonetheless public — they were written for a screen with no
 * account behind it and are left that way, so `config` still answers a bare
 * boolean and nothing about how the feature is wired. `claim` is the
 * authenticated one: it is what attaches a finished signature to an account.
 */
export interface EsignStartResponse {
  success: boolean;
  data: { txn: string; redirect_url: string; reference: string | null };
}

export interface EsignStatusResponse {
  success: boolean;
  data: {
    txn: string;
    /** Confirmed by the server against the TSP — never inferred from the redirect. */
    signed: boolean;
    /** A signature already spent on another account cannot be offered again. */
    already_used: boolean;
    signatory_name: string | null;
    signatory_email: string | null;
    /** The form as it was left, minus the password, which is never stored. */
    signup_draft: Record<string, unknown> | null;
    message: string | null;
  };
}

export interface EsignClaimResponse {
  success: boolean;
  message?: string;
  /** True only while the certifying authority has not produced the signed PDF yet. */
  pending?: boolean;
  data?: { signed: boolean; verified_at: string | null };
}

export const esignApi = baseApi.enhanceEndpoints({ addTagTypes: ["User"] }).injectEndpoints({
  endpoints: (builder) => ({
    getEsignConfig: builder.query<{ success: boolean; data: { enabled: boolean } }, void>({
      query: () => ({ url: "/esign/config" }),
    }),

    startEsign: builder.mutation<EsignStartResponse, Record<string, unknown>>({
      query: (body) => ({ url: "/esign/start", method: "POST", body }),
    }),

    getEsignStatus: builder.query<EsignStatusResponse, string>({
      query: (txn) => ({ url: `/esign/status/${txn}` }),
    }),

    /*
     * Binds a finished signature to the signed-in account.
     *
     * The only authenticated call here, and the one the onboarding step uses.
     * It doubles as the poll: the certifying authority assembles the signed PDF
     * after the cryptography finishes, so the browser can arrive back before the
     * document exists, and `pending` says exactly that rather than reporting a
     * perfectly good signature as a failure.
     *
     * Invalidates User so the profile — and with it the onboarding stepper —
     * re-reads the signature from the server rather than trusting this answer.
     */
    claimEsign: builder.mutation<EsignClaimResponse, { txn: string }>({
      query: (body) => ({ url: "/esign/claim", method: "POST", body }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const {
  useGetEsignConfigQuery,
  useStartEsignMutation,
  useLazyGetEsignStatusQuery,
  useClaimEsignMutation,
} = esignApi;
