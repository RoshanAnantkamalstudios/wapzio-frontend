/*
 * Consent source options for contact import and manual add (04 §4, §2 screens 5-6).
 *
 * The `value` of every entry must match backend/models/consent-record.model.js's
 * CONSENT_SOURCE_TYPES exactly — the server validates against that list and
 * rejects anything else. `quarantine: true` marks the three sources that cannot
 * support a lawful consent claim (backend QUARANTINE_SOURCES): picking one still
 * completes the import, but those contacts are written unmessageable.
 */
export interface ConsentSourceOption {
  value: string;
  label: string;
  quarantine?: boolean;
}

export const CONSENT_SOURCE_OPTIONS: ConsentSourceOption[] = [
  { value: "existing_customer", label: "Existing customer relationship" },
  { value: "web_form", label: "Web form signup" },
  { value: "checkout", label: "Checkout / purchase form" },
  { value: "in_store_qr", label: "In-store QR code" },
  { value: "whatsapp_keyword", label: "WhatsApp keyword opt-in" },
  { value: "whatsapp_optin_prompt", label: "WhatsApp opt-in prompt (Yes/No)" },
  { value: "ivr", label: "IVR / phone confirmation" },
  { value: "physical_form", label: "Physical / paper form" },
  { value: "api", label: "API integration" },
  { value: "crm_sync", label: "CRM sync" },
  { value: "imported_declared", label: "Declared elsewhere, documented" },
  { value: "purchased", label: "Purchased list", quarantine: true },
  { value: "scraped", label: "Scraped / harvested", quarantine: true },
  { value: "unknown", label: "Unknown / not sure", quarantine: true },
];
