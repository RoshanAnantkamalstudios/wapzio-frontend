/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Role {
  _id: string;
  name: string;
  description?: string;
  status: "active" | "inactive";
  system_reserved?: boolean;
}

export interface Permission {
  name: string;
  slug: string;
  description?: string;
}

export interface PermissionGroup {
  _id: string;
  module: string;
  description?: string;
  submodules: Permission[];
}

export interface GetRolesResponse {
  success: boolean;
  data: {
    roles: Role[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
      itemsPerPage: number;
    };
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  phone?: string;
  country?: string;
  country_code?: string;
  note?: string;
  is_phoneno_hide?: boolean;
  permissions?: string[];
  isSelfTenant?: boolean;
}

export interface LoginRequest {
  identifier: string;
  password: string;
  agenda?: string;
  role?: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: User;
}

export interface AuthState {
  authRedirectField: string;
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  permissions: PermissionGroup[];
}

export interface ForgotPasswordRequest {
  mobile?: string;
  email?: string;
  recaptcha_token?: string | null;
}

export interface VerifyOtpRequest {
  mobile?: string;
  email?: string;
  otp: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp?: string;
  new_password: string;
}

export interface ResetPasswordViaTokenRequest {
  token: string;
  new_password: string;
}

export interface GenericResponse {
  message: string;
  status?: boolean;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  data: {
    redirect: string;
  };
}

export interface RegisterConsentPayload {
  privacy_policy: boolean;
  terms: boolean;
  data_use: boolean;
  marketing: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  country: string;
  countryCode: string;
  password: string;
  consent: RegisterConsentPayload;
  recaptcha_token?: string | null;
}

export interface ConsentDocument {
  required: boolean;
  slug: string;
  title: string;
  url: string;
  version: string;
  available: boolean;
}

export interface ConsentDataUseItem {
  key: string;
  title: string;
  data: string;
  purpose: string;
}

export interface ConsentRequirements {
  /*
   * DPDP Act, 2023 s.9 age gate.
   *
   * The Act defines a child as anyone under eighteen and requires verifiable
   * parental consent before their personal data is processed. The wording and its
   * version come from the API, like every other consent text, so what the user
   * saw and what is stored against them cannot drift.
   */
  age_gate?: {
    required: boolean;
    version: string;
    text: string;
    basis: string;
  };
  company_name: string;
  contact_email: string | null;
  documents: {
    privacy_policy: ConsentDocument;
    terms: ConsentDocument;
  };
  data_use: {
    required: boolean;
    version: string;
    items: ConsentDataUseItem[];
    sharing: string[];
    rights: string[];
    retention: string;
    // DPDP Act s.5 / Rule 3: who to write to, the Board route and the language
    // option. All optional so an older API response still renders.
    contact?: {
      privacy_email: string | null;
      grievance_name: string | null;
      grievance_email: string | null;
      contact_person_name: string | null;
      contact_person_email: string | null;
    };
    language_note?: string;
    board_complaint_url?: string | null;
    // Present only when the person is signing up through a partner's link.
    partner_disclosure?: { partner_name: string; text: string } | null;
  };
  marketing: {
    required: boolean;
    description: string;
  };
}

export interface ConsentRequirementsResponse {
  success: boolean;
  data: ConsentRequirements;
}

export interface ResendOtpRequest {
  email: string;
}

export interface ConnectionPayload {
  code: string;
  signupData: any;
  workspace_id?: string;
}

export interface ConnectWhatsAppPayload {
  name?: string;
  provider?: string;
  phone_number_id?: string;
  access_token?: string;
  whatsapp_business_account_id?: string;
  registred_phone_number?: string;
  business_id?: string;
  app_id?: string;
  workspace_id?: string;
}

export interface ConnectWhatsAppResponse {
  success: boolean;
  message?: string;
  data?: {
    waba_id: string;
    waba_name?: string;
    instance_name?: string;
    status?: string;
    provider?: string;
    phone_id?: string;
    phone_number_id?: string;
    display_phone_number?: string;
    verified_name?: string;
    is_new_waba?: boolean;
    is_new_phone?: boolean;
  };
}

export interface UpdateProfilePayload {
  name: string;
  email: string;
  phone: string;
  country: string;
  country_code: string;
  note: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
}

export interface DynamicLogoProps {
  width?: number;
  height?: number;
  className?: string;
  skeletonClassName?: string;
  logoType?: "light" | "dark";
}

export interface AuthPageSetupBullet {
  title: string;
  points: string[];
}

export interface AuthPageSetupSidePanel {
  badge?: string;
  title: string;
  description: string;
  bullets: AuthPageSetupBullet[];
  footer: AuthPageSetupBullet[];
  image_url?: string;
  image_overlay?: number;
}

export interface AuthPageContent {
  title: string;
  subtitle: string;
  button_text: string;
  forgot_password_text?: string;
  signup_text?: string;
  signup_link_text?: string;
  login_text?: string;
  login_link_text?: string;
  back_to_login_text?: string;
  resend_text?: string;
  footer_text?: string;
  side_panel: AuthPageSetupSidePanel;
}

export interface AuthPageSetup {
  login_page: AuthPageContent;
  register_page: AuthPageContent;
  forgot_password_page: AuthPageContent;
  otp_page: AuthPageContent;
  reset_password_page: AuthPageContent;
}

export interface AuthPageSetupResponse {
  success: boolean;
  data: AuthPageSetup;
}

export interface OTPVerificationPageProps {
  type?: "forgot_password" | "signup";
}