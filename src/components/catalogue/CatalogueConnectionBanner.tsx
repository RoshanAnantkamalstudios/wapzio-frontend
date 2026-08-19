"use client";

import { CatalogueConnection } from "@/src/types/components/catalogue";
import { AlertTriangle, CheckCircle2, Clock, Loader2, Lock, ShoppingBag } from "lucide-react";
import { useTranslation } from "react-i18next";

/**
 * The catalogue page had exactly one failure mode: a red wall of Meta text over an empty
 * list, and it vanished on reload. This replaces it with the four states the stored
 * connection record can distinguish, because they have four different owners:
 *
 *   no_catalog        the merchant has attached nothing — they can fix it in minutes
 *   needs_permission  Meta will not grant catalogue access — we fix it, not them
 *   error             the WhatsApp connection itself is unusable — reconnect
 *   connected         normal, plus freshness, plus a warning if the LAST sync failed
 *
 * That last case is the important one. A mirror that renders saved rows in silence is
 * how a dead sync passes for live data for months, so a connected catalogue whose last
 * sync failed still shows its products — with the failure stated above them.
 *
 * Nothing here renders a business id, WABA id or numeric error code to a merchant. The
 * raw Meta wording is shown only when the operator asks for it, behind a details toggle.
 */
const CatalogueConnectionBanner = ({ connection, hasCatalogues }: { connection?: CatalogueConnection; hasCatalogues: boolean }) => {
  const { t } = useTranslation();

  if (!connection) return null;

  const { status, sync_in_progress, last_synced_at, last_successful_sync_at, last_sync_error, product_count } = connection;

  /**
   * Absolute local time, not "3 hours ago". A relative label has to read the clock during
   * render, which makes the component impure and freezes at whatever it said when it last
   * rendered — and for a freshness readout the actual time is what someone chasing a
   * failure wants anyway.
   */
  const formatWhen = (value: string | null) => {
    if (!value) return null;

    const when = new Date(value);
    if (Number.isNaN(when.getTime())) return null;

    return when.toLocaleString(undefined, {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (sync_in_progress) {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
        <Loader2 size={16} className="mt-0.5 min-w-4 animate-spin text-primary" />
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-bold text-primary">{t("catalogue_sync_running")}</span>
          <span className="text-[11px] text-slate-600 dark:text-gray-400">{t("catalogue_sync_running_desc")}</span>
        </div>
      </div>
    );
  }

  if (status === "needs_permission") {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-900/40 dark:bg-amber-900/10">
        <Lock size={16} className="mt-0.5 min-w-4 text-amber-500" />
        <div className="flex flex-col gap-1">
          <span className="text-xs font-bold text-amber-800 dark:text-amber-300">{t("catalogue_needs_permission")}</span>
          <span className="text-[11px] text-amber-700 dark:text-amber-400/80">{t("catalogue_needs_permission_desc")}</span>
          {last_sync_error && (
            <details className="mt-1">
              <summary className="cursor-pointer text-[10px] font-semibold text-amber-700/80 dark:text-amber-400/60">{t("technical_details")}</summary>
              <p className="mt-1 font-mono text-[10px] leading-relaxed break-words text-amber-800/70 dark:text-amber-400/50">{last_sync_error}</p>
            </details>
          )}
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900/40 dark:bg-red-900/10">
        <AlertTriangle size={16} className="mt-0.5 min-w-4 text-red-500" />
        <div className="flex flex-col gap-1">
          <span className="text-xs font-bold text-red-800 dark:text-red-300">{t("catalogue_connection_error")}</span>
          <span className="text-[11px] text-red-700 dark:text-red-400/80">{t("catalogue_connection_error_desc")}</span>
          {last_sync_error && (
            <details className="mt-1">
              <summary className="cursor-pointer text-[10px] font-semibold text-red-700/80 dark:text-red-400/60">{t("technical_details")}</summary>
              <p className="mt-1 font-mono text-[10px] leading-relaxed break-words text-red-800/70 dark:text-red-400/50">{last_sync_error}</p>
            </details>
          )}
        </div>
      </div>
    );
  }

  // Neutral, not red: nothing is broken, the merchant simply has not attached a
  // catalogue yet. This used to render as a Meta error and read like a fault.
  if (status === "no_catalog") {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 dark:border-(--card-border-color) dark:bg-(--card-color)">
        <ShoppingBag size={16} className="mt-0.5 min-w-4 text-slate-400" />
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-bold text-slate-700 dark:text-gray-300">{t("catalogue_none_attached")}</span>
          <span className="text-[11px] text-slate-500 dark:text-gray-400">{t("catalogue_none_attached_desc")}</span>
        </div>
      </div>
    );
  }

  if (status === "connected") {
    // A failure recorded after the last success is the case worth shouting about: the
    // rows below are real but stale, and silence here is what lets that go unnoticed.
    const staleWithError = Boolean(last_sync_error) && hasCatalogues;

    if (staleWithError) {
      return (
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-900/40 dark:bg-amber-900/10">
          <AlertTriangle size={16} className="mt-0.5 min-w-4 text-amber-500" />
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold text-amber-800 dark:text-amber-300">{t("catalogue_sync_had_warnings", { when: formatWhen(last_synced_at) || t("recently") })}</span>
            <span className="text-[11px] text-amber-700 dark:text-amber-400/80">{t("catalogue_showing_saved", { when: formatWhen(last_successful_sync_at) || t("recently") })}</span>
            <details className="mt-1">
              <summary className="cursor-pointer text-[10px] font-semibold text-amber-700/80 dark:text-amber-400/60">{t("technical_details")}</summary>
              <p className="mt-1 font-mono text-[10px] leading-relaxed break-words text-amber-800/70 dark:text-amber-400/50">{last_sync_error}</p>
            </details>
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-3 rounded-lg border border-emerald-100 bg-emerald-50/60 px-4 py-2.5 dark:border-emerald-900/30 dark:bg-emerald-900/10">
        <CheckCircle2 size={15} className="min-w-4 text-primary" />
        <span className="text-[11px] font-semibold text-slate-600 dark:text-gray-300">
          {t("catalogue_synced_summary", { count: product_count ?? 0 })}
        </span>
        {last_synced_at && (
          <span className="ml-auto flex items-center gap-1.5 text-[10px] font-medium text-slate-400 dark:text-gray-500">
            <Clock size={11} />
            {t("last_synced_when", { when: formatWhen(last_synced_at) })}
          </span>
        )}
      </div>
    );
  }

  // never_synced: no banner. An untouched page does not need a notice telling the
  // merchant that a thing they have not done yet has not been done.
  return null;
};

export default CatalogueConnectionBanner;
