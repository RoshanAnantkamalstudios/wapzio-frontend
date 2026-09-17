import type { EcommerceStore } from "@/src/types/ecommerce";

/**
 * What a store card says about a store, worked out in one place.
 *
 * The card shows a single status and, only when the merchant has something to
 * do, a short list of attention items with the action that fixes each one. A
 * healthy store shows no warnings at all.
 */

export const SHOPIFY_WEBHOOK_COUNT = 6;
export const WOO_PLUGIN_SIGNING_VERSION = "1.1.0";

export type StatusTone = "good" | "waiting" | "bad" | "off";

export interface StoreStatus {
  tone: StatusTone;
  label: string;
}

export type AttentionAction = "resync" | "download_plugin" | "details" | "edit";

export interface AttentionItem {
  tone: "warn" | "bad";
  title: string;
  body: string;
  action?: AttentionAction;
  actionLabel?: string;
}

export interface HealthFact {
  label: string;
  value: string;
  tone: "good" | "warn" | "bad" | "neutral";
}

const time = (value?: string | null) => (value ? new Date(value).getTime() : 0);

/** `1.10.0` is newer than `1.9.2`: compared numerically, never as text. */
export const versionAtLeast = (version: string | undefined, minimum: string) => {
  const parse = (v?: string) => String(v || "").split(".").map((part) => parseInt(part, 10) || 0);
  const a = parse(version);
  const b = parse(minimum);
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  }
  return true;
};

/** "just now", "12 min ago", "3 h ago", "yesterday", "4 days ago", then a date. */
export const relativeTime = (value?: string | null, now = Date.now()) => {
  if (!value) return "Never";
  const diff = Math.max(0, now - new Date(value).getTime());
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
};

export const storeStatus = (store: EcommerceStore): StoreStatus => {
  if (store.status === "error") return { tone: "bad", label: "Needs attention" };
  if (store.status === "disconnected") return { tone: "off", label: "Not connected" };
  if (!store.last_event_at) return { tone: "waiting", label: "Waiting for first event" };
  return { tone: "good", label: "Connected" };
};

/** Where the store lives, for the line under its name. */
export const storeAddress = (store: EcommerceStore) => {
  if (store.platform === "shopify") return store.shopify?.shop_domain || "";
  if (store.platform === "woocommerce") return (store.woocommerce?.base_url || "").replace(/^https?:\/\//, "");
  return "";
};

/**
 * The one platform-specific fact that tells a merchant their integration is
 * healthy: webhooks for Shopify, the plugin for WooCommerce, signing for a
 * custom store.
 */
export const integrationFact = (store: EcommerceStore): HealthFact => {
  if (store.platform === "shopify") {
    const count = store.shopify?.webhooks?.length || 0;
    return {
      label: "Webhooks",
      value: `${count} of ${SHOPIFY_WEBHOOK_COUNT}`,
      tone: count >= SHOPIFY_WEBHOOK_COUNT ? "good" : count === 0 ? "bad" : "warn",
    };
  }

  if (store.platform === "woocommerce") {
    const version = store.woocommerce?.plugin_version;
    if (!version) return { label: "Plugin", value: "Not installed", tone: "warn" };
    return {
      label: "Plugin",
      value: `v${version}`,
      tone: versionAtLeast(version, WOO_PLUGIN_SIGNING_VERSION) ? "good" : "warn",
    };
  }

  const custom = store.custom || ({} as EcommerceStore["custom"]);
  const signedAt = time(custom.last_signed_at);
  const unsignedAt = time(custom.last_unsigned_at);
  const failedAt = time(custom.last_signature_error_at);

  // Failing is the newest thing that happened, so it outranks both settings.
  if (failedAt && failedAt > signedAt && failedAt >= unsignedAt) {
    return { label: "Security", value: "Failing", tone: custom.require_signature ? "bad" : "warn" };
  }
  if (custom.require_signature) return { label: "Security", value: "Signed only", tone: "good" };
  if (signedAt && signedAt >= unsignedAt && signedAt >= failedAt) {
    return { label: "Security", value: "Signed", tone: "good" };
  }
  return { label: "Security", value: "Not signed", tone: "neutral" };
};

export const attentionItems = (store: EcommerceStore): AttentionItem[] => {
  const items: AttentionItem[] = [];

  if (store.last_error) {
    items.push({
      tone: "bad",
      title: "Connection problem",
      body: store.last_error,
      action: store.platform === "shopify" ? "edit" : "details",
      actionLabel: store.platform === "shopify" ? "Update credentials" : "Connection details",
    });
  }

  if (store.platform === "shopify") {
    const count = store.shopify?.webhooks?.length || 0;
    if (count < SHOPIFY_WEBHOOK_COUNT) {
      items.push({
        tone: count === 0 ? "bad" : "warn",
        title: count === 0 ? "No webhooks registered" : `Only ${count} of ${SHOPIFY_WEBHOOK_COUNT} webhooks registered`,
        body: "Carts and orders from Shopify can be missed until every webhook is registered.",
        action: "resync",
        actionLabel: "Re-sync webhooks",
      });
    }
  }

  if (store.platform === "woocommerce") {
    const version = store.woocommerce?.plugin_version;
    if (!version) {
      items.push({
        tone: "warn",
        title: "Plugin not installed yet",
        body: "Install Wapzio Connect on the WordPress site. The download already holds this store's connection details.",
        action: "download_plugin",
        actionLabel: "Download plugin",
      });
    } else if (!versionAtLeast(version, WOO_PLUGIN_SIGNING_VERSION)) {
      items.push({
        tone: "warn",
        title: `Plugin v${version} is out of date`,
        body: `Version ${WOO_PLUGIN_SIGNING_VERSION} signs every request, which lets you block anything not sent by the shop.`,
        action: "download_plugin",
        actionLabel: "Download update",
      });
    }
  }

  if (store.platform !== "shopify") {
    const custom = store.custom || ({} as EcommerceStore["custom"]);
    const signedAt = time(custom.last_signed_at);
    const unsignedAt = time(custom.last_unsigned_at);
    const failedAt = time(custom.last_signature_error_at);

    if (failedAt && failedAt > signedAt && failedAt >= unsignedAt) {
      items.push({
        tone: custom.require_signature ? "bad" : "warn",
        title: custom.require_signature ? "Requests are being rejected" : "Request signatures are failing",
        body: custom.last_signature_error || "Signed requests from this store do not verify.",
        action: "details",
        actionLabel: "Connection details",
      });
    } else if (custom.require_signature && unsignedAt && unsignedAt > signedAt) {
      items.push({
        tone: "bad",
        title: "Unsigned requests are being rejected",
        body: "This store only accepts signed requests, and something is still sending unsigned ones.",
        action: "details",
        actionLabel: "Connection details",
      });
    }
  }

  return items;
};
