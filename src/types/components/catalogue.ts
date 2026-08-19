/**
 * The shape the catalogue endpoints actually return. It previously declared `total`
 * and `perPage`, which no catalogue endpoint has ever sent — so the table read
 * `pagination.total`, got undefined, and typecheck confirmed a field that does not
 * exist. `hasNextPage` / `hasPreviousPage` were never sent either.
 */
export interface Pagination {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  itemsPerPage: number;
}

/**
 * The stored outcome of the last catalogue sync. `status` is the closed set the page
 * switches on; it is computed from the last sync result and never from a live Meta call
 * at render time, so a reload cannot turn a failure back into a blank empty state.
 */
export interface CatalogueConnection {
  status: "never_synced" | "connected" | "no_catalog" | "needs_permission" | "error";
  message: string;
  sync_in_progress: boolean;
  sync_started_at: string | null;
  last_synced_at: string | null;
  last_successful_sync_at: string | null;
  product_count: number | null;
  catalog_ids: string[];
  // Meta's raw wording. For the operator — the merchant reads `message`.
  last_sync_error: string | null;
  last_sync_error_details: string[];
  credential_label: string | null;
  platform_token_configured: boolean;
}

export interface AvailableCatalogue {
  id: string;
  _id: string;
  name: string;
  product_count: number;
  catalog_id: string;
}

export interface Catalogue {
  _id: string;
  user_id: string;
  waba_id: string;
  catalog_id: string;
  name: string;
  currency: string;
  country: string;
  is_linked: boolean;
  is_active: boolean;
  meta_data: {
    id: string;
    name: string;
  };
  deleted_at: string | null;
  createdAt: string;
  updatedAt: string;
  __v: number;
  product_count: number;
}

export interface ProductAttribute {
  key: string;
  value: string;
}

export interface Product {
  _id: string;
  user_id: string;
  catalog_id: string;
  product_external_id: string;
  name: string;
  description: string;
  price: string | number;
  sale_price?: string | number;
  currency: string;
  availability: string;
  condition: string;
  image_urls: string[];
  image_url: string;
  url: string;
  category: string;
  brand: string;
  retailer_id: string;
  is_active: boolean;
  is_variant: boolean;
  retailer_product_group_id: string;
  parent_product_external_id: string | null;
  deleted_at: string | null;
  createdAt: string;
  updatedAt: string;
  __v: number;
  variants: Product[];
  // Mirrored from Meta. WhatsApp only shows a product that is published AND has
  // passed commerce review, which is why a catalogue can list five items here and
  // show one on the phone. null means Meta has not told us yet — not "fine".
  visibility?: string | null;
  review_status?: string | null;
  shows_on_whatsapp?: boolean | null;
  whatsapp_visibility_reason?: string | null;
}

export interface ProductPayload {
  retailer_id: string;
  name: string;
  description: string;
  price: number;
  sale_price: number;
  currency: string;
  availability: string;
  condition: string;
  image_urls: string[];
  image_url: string;
  url: string;
  category: string;
  brand: string;
}

export interface ProductFormProps {
  initialData?: Partial<Product>;
  onSubmit: (data: ProductPayload) => Promise<void>;
  isLoading: boolean;
  title: string;
}
