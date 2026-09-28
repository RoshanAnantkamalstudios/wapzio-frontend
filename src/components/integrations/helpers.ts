import type { ApiConnectionStatus, IntegrationProvider, IntegrationRecipeState } from "@/src/redux/api/integrationApi";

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
