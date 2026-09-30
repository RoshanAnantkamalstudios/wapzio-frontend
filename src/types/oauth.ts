// AI Assistant OAuth consent — mirrors wapzio-backend/mcp/oauth/consent.js responses.

export type OAuthConsentStatus = "pending" | "approved" | "denied" | "expired" | "consumed";

export interface OAuthScopeDescription {
  scope: string;
  label: string;
}

export interface OAuthConsentRequest {
  status: OAuthConsentStatus;
  client_name: string;
  scopes: OAuthScopeDescription[];
  requested_at: string;
  expires_at: string;
}

export interface OAuthConsentResponse {
  success: boolean;
  message?: string;
  data: OAuthConsentRequest;
}

export interface OAuthConsentDecisionResponse {
  success: boolean;
  message?: string;
  data: { redirect_url: string };
}
