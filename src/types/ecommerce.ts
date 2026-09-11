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
  };

  custom: {
    ingest_token: string | null;
    ingest_url: string | null;
  };
}

export interface CreateStorePayload {
  name: string;
  platform: EcommercePlatform;
  checkout_platform?: CheckoutPlatform;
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
