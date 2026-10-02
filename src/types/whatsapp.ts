export interface WABAConnectionPhoneNumber {
  id: string;
  phone_number_id: string;
  display_phone_number: string;
  verified_name?: string;
  quality_rating?: string;
  status?: string;
  /** Meta registration state of the number; undefined on older backends. */
  registration_status?: "pending" | "registered" | "pin_required" | "failed" | "not_required";
  is_active: boolean;
  name_status?: string;
  code_verification_status?: string;
  rejection_reason?: string;
}

export interface WABAConnection {
  id: string;
  _id?: string; // Sometimes returned as _id from MongoDB
  name: string;
  whatsapp_business_account_id: string;
  app_id: string;
  access_token: string;
  is_active: boolean;
  phone_numbers: WABAConnectionPhoneNumber[];
  phone_numbers_count: number;
  account_review_status?: string;
  business_verification_status?: string;
}

export interface ConnectionsResponse {
  success: boolean;
  data: WABAConnection[];
  total_wabas: number;
}

export interface WabaSetupStep {
  id: string;
  title: string;
  description: string;
  color: string;
  bgColor: string;
  iconName: "Phone" | "AppWindow" | "Key" | "Webhook" | "CheckCircle2";
}

export interface WabaSetupGuideProps {
  isConnected: boolean;
}

/** Whether Meta lets a number send at all, judged from its display name status. */
export type PhoneSendingState = "ok" | "warning" | "blocked" | "unknown";

export interface WabaPhoneNumber {
  id: string;
  display_phone_number: string;
  verified_name: string;
  quality_rating: string;
  is_primary: string | boolean;
  code_verification_status: string;
  phone_number_id: string;
  /** Meta's name_status: APPROVED, PENDING_REVIEW, DECLINED, NON_EXISTS, ... */
  name_status?: string | null;
  display_name_label?: string | null;
  sending?: PhoneSendingState;
  sending_reason?: string | null;
  /** 3.3's own fields, filled by the whatsapp-status-sync cron. */
  rejection_reason?: string;
  status?: string;
}

/** One number as reported by the token-health endpoint the header badge polls. */
export interface PhoneNumberHealth {
  waba_id: string;
  id: string;
  phone_number_id: string;
  display_phone_number: string;
  verified_name?: string | null;
  is_primary: boolean;
  is_active: boolean;
  sending: PhoneSendingState;
  reason?: string | null;
  display_name_status?: string | null;
  display_name_label?: string | null;
  is_meta_provided?: boolean;
}

export interface PhoneNumbersProps {
  wabaId: string;
  waba?: WABAConnection;
}
