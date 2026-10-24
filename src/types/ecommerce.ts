export type EcommercePlatform = "shopify" | "woocommerce" | "custom";
export type EcommerceStoreStatus = "connected" | "disconnected" | "error";
export type CheckoutPlatform = "native" | "razorpay" | "shiprocket" | "gokwik" | "breeze" | "other";

export interface ShopifyWebhookRegistration {
  topic: string;
  shopify_id: string;
}

/**
 * A store as the API returns it.
 *
 * Credentials never come back in full: each secret is reported as a `has_*`
 * boolean plus a masked `*_hint`, enough to recognise which key was pasted
 * without being able to read it. The ingest token is the exception — it is
 * public by design, since it sits in the URL the merchant pastes into their
 * own store.
 */
export interface EcommerceStore {
  _id: string;
  name: string;
  platform: EcommercePlatform;
  status: EcommerceStoreStatus;
  currency: string;
  timezone: string;
  /** Prefixed onto cart phone numbers that arrive without one. Digits, no plus. */
  default_country_code: string;
  checkout_platform: CheckoutPlatform;
  waba_id: string | null;
  last_event_at: string | null;
  last_error: string;
  created_at: string;
  updated_at: string;

  shopify: {
    shop_domain: string;
    api_version: string;
    has_access_token: boolean;
    access_token_hint: string;
    has_api_secret: boolean;
    api_secret_hint: string;
    webhooks: ShopifyWebhookRegistration[];
    webhook_address: string;
  };

  woocommerce: {
    base_url: string;
    consumer_key: string;
    has_consumer_secret: boolean;
    consumer_secret_hint: string;
    /** Reported by the Wapzio Connect plugin on its last ping; empty until it connects. */
    plugin_version?: string;
    has_plugin_callback?: boolean;
  };

  custom: {
    ingest_token: string | null;
    ingest_url: string | null;
    has_signing_secret?: boolean;
    require_signature?: boolean;
    last_signed_at?: string | null;
    last_unsigned_at?: string | null;
    last_signature_error?: string;
    last_signature_error_at?: string | null;
  };
}

export interface CreateStorePayload {
  name: string;
  platform: EcommercePlatform;
  checkout_platform?: CheckoutPlatform;
  /** Custom stores only — Shopify and WooCommerce report their own. */
  currency?: string;
  default_country_code?: string;
  waba_id?: string | null;
  shopify?: {
    shop_domain?: string;
    admin_api_access_token?: string;
    api_secret?: string;
    api_version?: string;
  };
  woocommerce?: {
    base_url?: string;
    consumer_key?: string;
    consumer_secret?: string;
  };
}

export type UpdateStorePayload = Partial<Omit<CreateStorePayload, "platform">>;

export interface StoreListResponse {
  success: boolean;
  data: {
    stores: EcommerceStore[];
    webhook_address: string;
  };
}

export interface StoreResponse {
  success: boolean;
  data: EcommerceStore;
  message?: string;
}

export interface StoreTestResponse {
  success: boolean;
  data: {
    ok: boolean;
    message: string;
    store?: EcommerceStore;
  };
}

export interface StoreGenericResponse {
  success: boolean;
  message?: string;
  data?: unknown;
}

export const PLATFORM_LABELS: Record<EcommercePlatform, string> = {
  shopify: "Shopify",
  woocommerce: "WooCommerce",
  custom: "Custom store",
};

export const CHECKOUT_PLATFORM_LABELS: Record<CheckoutPlatform, string> = {
  native: "Store's own checkout",
  razorpay: "Razorpay",
  shiprocket: "Shiprocket Checkout",
  gokwik: "GoKwik",
  breeze: "Breeze",
  other: "Other",
};

// ---------------------------------------------------------------------------
// Abandoned carts
// ---------------------------------------------------------------------------

export type CartStatus =
  | "open"
  | "scheduled"
  | "messaged"
  | "recovered"
  | "expired"
  | "skipped"
  | "failed";

export type CartSkipReason =
  | "no_phone"
  | "suppressed"
  | "no_consent"
  | "frequency_cap"
  | "quiet_hours"
  | "gate_blocked"
  | "below_min_value"
  | "no_flow"
  | "ordered"
  | "";

export interface CartItem {
  product_id: string;
  variant_id: string;
  title: string;
  variant: string;
  quantity: number;
  price: number;
  image_url: string;
  url: string;
}

export interface CartAttempt {
  step: number;
  sent_at: string;
  template_name: string;
  message_id: string;
  status: "sent" | "failed" | "skipped";
  skip_reason: string;
  error: string;
}

export interface AbandonedCart {
  _id: string;
  store_id: { _id: string; name: string; platform: EcommercePlatform } | string;
  contact_id?: { _id: string; name: string; phone_number: string } | string | null;
  external_id: string;
  recovery_code: string;
  phone: string;
  phone_e164: string;
  email: string;
  first_name: string;
  last_name: string;
  items: CartItem[];
  currency: string;
  subtotal: number;
  total: number;
  checkout_url: string;
  status: CartStatus;
  skip_reason: CartSkipReason;
  attempts: CartAttempt[];
  recovered_order?: {
    external_order_id: string;
    total: number;
    currency: string;
    at: string | null;
    matched_by: "external_id" | "phone" | "";
  };
  clicked_at: string | null;
  click_count: number;
  last_activity_at: string;
  expires_at: string | null;
  source: EcommercePlatform;
  created_at: string;
  updated_at: string;
  /** Only returned by the single-cart endpoint, for the raw payload viewer. */
  raw_payload?: unknown;
}

export interface CartListResponse {
  success: boolean;
  data: {
    carts: AbandonedCart[];
    stores: { _id: string; name: string; platform: EcommercePlatform }[];
    pagination: { page: number; limit: number; total: number; pages: number };
  };
}

export interface CartSummaryResponse {
  success: boolean;
  data: {
    captured: number;
    with_phone: number;
    without_phone: number;
    recovered: number;
    skipped: number;
    cart_value: number;
    recovered_value: number;
    by_status: Record<string, number>;
  };
}

export interface CartDetailResponse {
  success: boolean;
  data: AbandonedCart;
}

export const CART_STATUS_LABELS: Record<CartStatus, string> = {
  open: "Open",
  scheduled: "Scheduled",
  messaged: "Messaged",
  recovered: "Recovered",
  expired: "Expired",
  skipped: "Skipped",
  failed: "Failed",
};

/** Why a cart was never messaged, in words a merchant can act on. */
export const SKIP_REASON_LABELS: Record<string, string> = {
  no_phone: "No phone number at checkout",
  suppressed: "Customer opted out",
  no_consent: "No marketing consent",
  frequency_cap: "Daily message cap reached",
  quiet_hours: "Inside quiet hours",
  gate_blocked: "Blocked by the compliance gate",
  below_min_value: "Below the minimum cart value",
  no_flow: "No recovery flow set up",
  ordered: "Shopper placed an order",
};

// ---------------------------------------------------------------------------
// Recovery flows
// ---------------------------------------------------------------------------

export interface RecoveryStep {
  step: number;
  /** Minutes from the cart's last activity, not from the previous step. */
  delay_minutes: number;
  template_id: string | null;
  variables_mapping: Record<string, string>;
  discount_code: string;
  is_active: boolean;
}

export interface QuietHours {
  enabled: boolean;
  start: string;
  end: string;
  timezone: string;
}

export interface RecoveryFlow {
  _id: string;
  store_id: string;
  is_active: boolean;
  steps: RecoveryStep[];
  quiet_hours: QuietHours;
  max_messages_per_contact_per_day: number;
  min_cart_value: number;
  stop_on_order: boolean;
  require_opt_in: boolean;
  waba_id: string | null;
}

export interface RecoveryTemplate {
  _id: string;
  template_name: string;
  language: string;
  category: string;
  body_variables: { key: string }[];
  /** False means the message cannot carry the shopper back to their own cart. */
  has_dynamic_url_button: boolean;
}

export interface RecoveryFlowResponse {
  success: boolean;
  data: {
    flow: RecoveryFlow;
    store: { _id: string; name: string; currency: string };
    templates: RecoveryTemplate[];
    /** Names a merchant can map into template placeholders. */
    variables: string[];
    /** Exactly what a template's URL button must link to, for this environment. */
    recovery_link_base: string;
  };
}

/** Human copy for each variable, so the mapper is not a list of bare keys. */
/** One step's drafted template, on its way to the template builder. */
export interface RecoveryCopyDraft {
  step: number;
  delay_minutes: number;
  discount_code: string;
  template_name: string;
  category: string;
  language: string;
  body: string;
  /** Only the cart variables the sender can actually fill. */
  variables: string[];
  /** Sample values, so Meta does not reject the template for blank examples. */
  variables_example: { key: string; example: string }[];
  /** The URL button that carries the shopper back to their own cart. */
  button: { type: string; text: string; url: string };
}

export interface RecoveryCopySuggestResponse {
  success: boolean;
  data: { drafts: RecoveryCopyDraft[] };
}

export const VARIABLE_HINTS: Record<string, string> = {
  first_name: "Shopper's first name",
  last_name: "Shopper's last name",
  full_name: "Shopper's full name",
  cart_total: "Cart total with currency",
  currency: "Currency code",
  item_count: "How many items",
  first_product: "Name of the first item",
  items_list: "Up to 5 items, comma separated",
  checkout_link: "Link back to their cart",
  discount_code: "This step's discount code",
  store_name: "Your store name",
};

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export interface ReportFunnelStage {
  stage: "captured" | "with_phone" | "messaged" | "delivered" | "clicked" | "recovered";
  label: string;
  value: number;
}

export interface ReportStepRow {
  step: number;
  sent: number;
  /** Recoveries where this was the last reminder the shopper got before ordering. */
  credited: number;
  credited_value: number;
  conversion: number;
}

export interface ReportTrendPoint {
  date: string;
  captured: number;
  recovered: number;
}

export interface ReportSpendLine {
  country: string;
  messages: number;
  unit_price: number;
  currency: string;
  priced_from: string;
}

export interface EcommerceReport {
  window: { from: string; to: string; tz: string };
  /** The window held more carts than the report reads; numbers are partial. */
  truncated: boolean;
  /** One currency code, "MIXED" across stores in different currencies, or "". */
  currency: string;
  kpis: {
    captured: number;
    with_phone: number;
    messaged: number;
    messages_sent: number;
    /** Carts with at least one reminder Meta confirmed as delivered, and the message count. */
    delivered: number;
    messages_delivered: number;
    clicked: number;
    recovered: number;
    recovered_by_whatsapp: number;
    cart_value: number;
    recovered_value: number;
    recovered_value_by_whatsapp: number;
    recovery_rate: number;
  };
  funnel: ReportFunnelStage[];
  steps: ReportStepRow[];
  trend: ReportTrendPoint[];
  spend: {
    total: number;
    currency: string | null;
    mixed_currency: boolean;
    unpriced_messages: number;
    lines: ReportSpendLine[];
    estimated: boolean;
    note: string;
  };
  roi: number | null;
}

export interface EcommerceReportResponse {
  success: boolean;
  data: EcommerceReport;
}

export interface ReportQuery {
  days?: number;
  store_id?: string;
  tz?: string;
}

// ---------------------------------------------------------------------------
// Order messages
// ---------------------------------------------------------------------------

export type OrderEventName =
  | "order_placed"
  | "cod_confirmation"
  | "cod_reminder"
  | "order_shipped"
  | "order_cancelled"
  | "feedback"
  | "reorder";

export interface OrderMessageEvent {
  event: OrderEventName;
  is_active: boolean;
  template_id: string | null;
  variables_mapping: Record<string, string>;
  /** Minutes to wait: cod_reminder after the confirmation, feedback after shipping, reorder after the order. */
  delay_minutes: number;
}

export interface OrderMessageFlow {
  _id: string;
  store_id: string;
  events: OrderMessageEvent[];
  cod: {
    confirmed_text: string;
    cancelled_text: string;
    write_shopify_tags: boolean;
    confirm_tag: string;
    cancel_tag: string;
  };
  feedback?: {
    /** Free text after a feedback tap. */
    thanks_text: string;
  };
}

export interface OrderMessageTemplate {
  _id: string;
  template_name: string;
  language: string;
  category: string;
  body_variables: { key: string }[];
  /** The COD events need two: the first confirms, the second cancels. */
  quick_reply_count: number;
}

export interface OrderMessageFlowResponse {
  success: boolean;
  data: {
    flow: OrderMessageFlow;
    store: { _id: string; name: string; platform: EcommercePlatform; currency: string };
    templates: OrderMessageTemplate[];
    variables: string[];
  };
}

export interface StoreOrderMessage {
  event: string;
  sent_at: string;
  template_name: string;
  message_id: string;
  status: "sent" | "failed" | "skipped";
  reason: string;
  error: string;
}

export interface StoreOrderRow {
  _id: string;
  store_id: { _id: string; name: string; platform: EcommercePlatform } | string;
  external_order_id: string;
  order_number: string;
  phone_e164: string;
  first_name: string;
  last_name: string;
  total: number;
  currency: string;
  payment_method: "cod" | "prepaid" | "unknown";
  status: "placed" | "cancelled" | "shipped" | "delivered";
  cod: { state: "none" | "awaiting" | "confirmed" | "cancelled" | "expired"; answered_at: string | null };
  tracking: { number: string; url: string; company: string };
  shopify_tag_written: string;
  marketing_consent?: boolean | null;
  feedback?: { answer: string; answer_index: number | null; answered_at: string | null };
  messages: StoreOrderMessage[];
  placed_at: string;
}

export interface StoreOrderListResponse {
  success: boolean;
  data: { orders: StoreOrderRow[] };
}

/** When each message goes out, in the merchant's words. */
export const ORDER_EVENT_COPY: Record<OrderEventName, { title: string; when: string }> = {
  order_placed: { title: "Order placed", when: "Sent when a prepaid order comes in." },
  cod_confirmation: {
    title: "COD confirmation",
    when: "Sent when a Cash on Delivery order comes in, with Confirm and Cancel buttons.",
  },
  cod_reminder: { title: "COD reminder", when: "Sent if the shopper has tapped neither button after the delay." },
  order_shipped: { title: "Order shipped", when: "Sent when the order is fulfilled. Put the tracking variables in the copy." },
  order_cancelled: {
    title: "Order cancelled",
    when: "Sent when the store cancels the order. Never sent if the shopper cancelled it themselves.",
  },
  feedback: {
    title: "Feedback request",
    when: "Sent after the order ships, asking how it went. Not sent to shoppers who replied STOP or said no to WhatsApp updates.",
  },
  reorder: {
    title: "Reorder reminder",
    when: "Sent some time after the order, inviting the shopper to buy again. Not sent to shoppers who replied STOP or said no to WhatsApp updates.",
  },
};

/** Promotional: skipped for opted-out shoppers and held back by the store's quiet hours. */
export const PROMOTIONAL_ORDER_EVENTS: OrderEventName[] = ["feedback", "reorder"];

export const ORDER_VARIABLE_HINTS: Record<string, string> = {
  first_name: "Shopper's first name",
  full_name: "Shopper's full name",
  order_number: "Order number (#1001)",
  order_total: "Order total with currency",
  currency: "Currency code",
  item_count: "How many items",
  first_product: "Name of the first item",
  items_list: "Up to 5 items, comma separated",
  payment_method: "Cash on Delivery / Prepaid",
  tracking_number: "Tracking / AWB number",
  tracking_url: "Tracking link",
  tracking_company: "Courier name",
  store_name: "Your store name",
};

export const COD_STATE_LABELS: Record<StoreOrderRow["cod"]["state"], string> = {
  none: "—",
  awaiting: "Awaiting reply",
  confirmed: "Confirmed",
  cancelled: "Cancelled by shopper",
  expired: "No reply",
};
