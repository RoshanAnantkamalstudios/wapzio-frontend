import { baseApi } from "./baseApi";

/**
 * Aadhaar eSign at sign-up.
 *
 * Every endpoint here is called BEFORE an account exists, so none of them carry
 * a token and none of them may be given anything worth stealing. `config`
 * deliberately answers a bare boolean — not the host, not the reason it is off,
 * because the reason is operational detail on a page anyone can load.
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

export const esignApi = baseApi.injectEndpoints({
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
  }),
});

export const {
  useGetEsignConfigQuery,
  useStartEsignMutation,
  useLazyGetEsignStatusQuery,
} = esignApi;
