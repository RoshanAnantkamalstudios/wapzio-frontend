import type { ApiConnectionStatus, IntegrationProvider, IntegrationRecipeState } from "@/src/redux/api/integrationApi";
import type { ExternalWebhook, ExternalWebhookEvent } from "@/src/redux/api/externalWebhookApi";

/** What the card shows, derived from the connection rather than stored. */
export type CardStatus = "coming_soon" | "not_connected" | "connected" | "expired" | "attention";

export const deriveStatus = (provider: IntegrationProvider): CardStatus => {
  const connection = provider.connection;
  if (!connection) return provider.available ? "not_connected" : "coming_soon";
  // A disconnected row is kept so the tenant's choices survive a reconnect, but
  // there is no login behind it any more — the card must read as not connected.
  if (connection.status === "disconnected") return provider.available ? "not_connected" : "coming_soon";
  if (connection.status === "expired" || connection.status === "error") return "expired";
  if ((connection.health?.consecutive_failures || 0) >= 3) return "attention";
  return "connected";
};

export const STATUS_COPY: Record<CardStatus, { label: string; className: string }> = {
  coming_soon: {
    label: "Coming soon",
    className: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  },
  not_connected: {
    label: "Not connected",
    className: "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700",
  },
  connected: {
    label: "Connected",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900",
  },
  expired: {
    label: "Reconnect needed",
    className: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
  },
  attention: {
    label: "Needs attention",
    className: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
  },
};

/** Tiles for platforms calling INTO Wapzio. Status is decided by the backend from real usage. */
export const API_STATUS_COPY: Record<ApiConnectionStatus, { label: string; className: string }> = {
  connected: STATUS_COPY.connected,
  waiting: {
    label: "Waiting for first call",
    className: "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700",
  },
  idle: {
    label: "Not calling lately",
    className: STATUS_COPY.attention.className,
  },
  paused: {
    label: "Paused",
    className: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  },
};

export const relativeTime = (iso?: string | null): string => {
  if (!iso) return "";
  const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 45) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} d ago`;
  return new Date(iso).toLocaleDateString();
};

/** The message RTK Query hands back for a failed mutation, or a fallback sentence. */
export const errorText = (error: unknown, fallback: string): string => {
  const data = (error as { data?: { message?: string; error?: string } } | undefined)?.data;
  return data?.message || data?.error || fallback;
};

export const enabledCount = (provider: IntegrationProvider): number =>
  provider.connection?.recipes.filter((recipe) => recipe.enabled).length ?? 0;

export const recipeStatusLine = (state: IntegrationRecipeState | undefined, triggerLabel: string): string => {
  if (!state?.enabled) return "";
  const stats = state.stats;
  if (stats?.last_success_at) {
    const runs = stats.runs || 0;
    return `Last ran ${relativeTime(stats.last_success_at)} · ${runs} ${runs === 1 ? "run" : "runs"}`;
  }
  return `On · waiting for the first ${triggerLabel.toLowerCase()}`;
};

// ---------------------------------------------------------------------------
// Outbound webhooks — Wapzio POSTs events to the tenant's own website/server.
// Same rows as Integration Tools > Outbound Webhooks; only the presentation
// is different here (a tile with a status, not a table).
// ---------------------------------------------------------------------------

export type WebhookStatus = "connected" | "waiting" | "failing" | "paused";

/** Decided from the delivery stats the backend keeps on the row; nothing is stored. */
export const deriveWebhookStatus = (webhook: ExternalWebhook): WebhookStatus => {
  if (!webhook.is_active) return "paused";
  const stats = webhook.stats || {};
  if (!stats.last_delivery_at) return "waiting";
  const code = stats.last_status_code;
  // last_error is cleared to null on a successful attempt, so it alone says
  // "the most recent delivery failed"; the code check is belt and braces.
  if (stats.last_error || (typeof code === "number" && (code < 200 || code >= 300))) return "failing";
  return "connected";
};

export const WEBHOOK_STATUS_COPY: Record<WebhookStatus, { label: string; className: string }> = {
  connected: STATUS_COPY.connected,
  waiting: {
    label: "Waiting for first event",
    className: API_STATUS_COPY.waiting.className,
  },
  failing: {
    label: "Needs attention",
    className: STATUS_COPY.attention.className,
  },
  paused: API_STATUS_COPY.paused,
};

/** Plain-language names for the events a website can receive. Order = display order. */
export const WEBHOOK_EVENT_COPY: { id: ExternalWebhookEvent; label: string; description: string }[] = [
  { id: "message.received", label: "Customer messages", description: "A customer sends you a WhatsApp message." },
  { id: "message.sent", label: "Messages you send", description: "Wapzio sends a customer a message — by agent, bot, template or campaign." },
  { id: "message.status", label: "Delivery updates", description: "A message you sent is delivered, read or fails." },
  { id: "order.cod_confirmed", label: "COD orders confirmed", description: "A shopper taps Confirm on a Cash on Delivery message." },
  { id: "order.cod_cancelled", label: "COD orders cancelled", description: "A shopper taps Cancel on a Cash on Delivery message." },
  { id: "order.feedback", label: "Order feedback", description: "A shopper answers a feedback message." },
];

export const webhookEventLabel = (id: string): string => WEBHOOK_EVENT_COPY.find((e) => e.id === id)?.label || id;

/** "kitchenkraft.in" from a full URL — what a non-technical reader recognises. */
export const webhookHost = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};
