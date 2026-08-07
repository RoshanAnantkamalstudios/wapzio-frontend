export interface OrderWindow {
  is_open: boolean;
  last_client_reply_at: string | null;
  expires_at: string | null;
  remaining_minutes: number;
}

export interface OrderDeskItem {
  _id: string;
  product_retailer_id: string;
  name: string | null;
  price: number | null;
  quantity: number | null;
  line_total: number;
  product_details: {
    name: string;
    image_urls: string[];
    category: string;
    brand: string;
  } | null;
}

export interface OrderDeskContact {
  _id: string;
  name?: string;
  phone_number?: string;
  email?: string;
  last_incoming_message_at?: string | null;
}

export interface OrderDesk {
  _id: string;
  display_order_id: string;
  wa_order_id: string | null;
  status: string;
  payment_status: "unpaid" | "paid";
  currency: string | null;
  contact_id: OrderDeskContact | null;
  created_at: string;
  updated_at: string;

  items: OrderDeskItem[];

  subtotal: number;
  shipping_amount: number;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  discount_amount: number;
  total_price: number | null;

  shipping_method: "delivery" | "self_pickup" | "in_store" | null;
  tracking_number: string;
  delivery_partner: string;
  delivery_note: string;
  delivery_datetime: string | null;

  ship_to_name: string;
  ship_to_phone: string;
  address: string;
  house_number: string;
  building_name: string;
  tower_number: string;
  landmark_area: string;
  city: string;
  state: string;
  pin_code: string;

  transaction_id: string;
  payment_method: string;

  order_note: string;
  cancel_reason: string;
  cancelled_at: string | null;

  window: OrderWindow;
  payment_link_sent: boolean;
  payment_link: string | null;

  storefront: {
    currency_symbol: string;
    currency_code: string;
    has_default_template: boolean;
    enable_delivery: boolean;
    enable_self_pickup: boolean;
    enable_in_store: boolean;
  };
}
