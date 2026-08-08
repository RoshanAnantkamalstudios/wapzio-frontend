import type { Product } from "./components/catalogue";

export interface CatalogueCollectionProduct
  extends Pick<Product, "_id" | "name" | "retailer_id" | "image_urls" | "price" | "currency"> {
  sale_price?: string | number;
  availability?: string;
}

export interface CatalogueCollection {
  _id: string;
  user_id: string;
  catalog_id: string | { _id: string; name: string; catalog_id: string } | null;
  name: string;
  description: string;
  retailer_ids: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
  /** Resolved from retailer_ids by the API so the list can show thumbnails. */
  products?: CatalogueCollectionProduct[];
  product_count?: number;
  /** Retailer ids in this collection that no longer match a synced product. */
  missing_retailer_ids?: string[];
}

export interface CatalogueCollectionPayload {
  name?: string;
  description?: string;
  catalog_id?: string | null;
  retailer_ids?: string[];
  is_active?: boolean;
}

export interface CatalogueCollectionsResponse {
  success: boolean;
  data: {
    collections: CatalogueCollection[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
      itemsPerPage: number;
    };
  };
}

export interface SendCollectionPayload {
  contact_id?: string;
  phone_number?: string;
  whatsapp_phone_number_id?: string;
  header_text?: string;
  body_text?: string;
}

export interface CatalogueSettings {
  _id: string;
  user_id: string;

  logo_url: string;
  business_name: string;
  business_address: string;
  business_phone: string;
  business_whatsapp: string;
  business_email: string;
  gstin_vat: string;
  currency_code: string;
  currency_symbol: string;
  address_country: string;

  shipping_amount: number;
  shipping_description: string;
  is_shipping_free: boolean;
  shipping_free_from_amount: number;

  enable_delivery: boolean;
  enable_self_pickup: boolean;
  enable_in_store: boolean;

  is_discount_auto_apply: boolean;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  discount_from_amount: number;

  /** Master switch for the automatic Confirm → fulfilment → address flow. */
  auto_conversation_enabled: boolean;

  cart_review_body: string;
  cart_review_footer: string;
  order_message: string;
  address_message: string;
  address_message_enabled: boolean;

  // Order-conversation copy. Empty means the built-in wording is used.
  confirm_button_text: string;
  cancel_button_text: string;
  order_confirmed_message: string;
  order_cancelled_message: string;
  fulfilment_prompt_message: string;
  self_pickup_message: string;
  in_store_message: string;
  address_received_message: string;

  default_template_id: string | null;
  thumbnail_retailer_id: string;

  created_at: string;
  updated_at: string;
}

export interface CatalogueUtilityTemplate {
  _id: string;
  template_name: string;
  language: string;
  category: string;
  status: string;
  message_body?: string;
}

export interface CatalogueSettingsResponse {
  success: boolean;
  data: {
    settings: CatalogueSettings;
    utility_templates: CatalogueUtilityTemplate[];
    /** Built-in wording used whenever a copy field is left blank. */
    conversation_defaults?: Record<string, string>;
  };
}
