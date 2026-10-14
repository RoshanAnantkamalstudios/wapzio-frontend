/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { cn } from "@/src/lib/utils";
import { formatDateTime } from "@/src/utils";
import { AlertTriangle, CheckCircle2, Clock, ExternalLink, Info, PauseCircle } from "lucide-react";

/**
 * Meta's verdict on an ad — in review, rejected and why, running, or stopped
 * by a paused parent.
 *
 * `status` on the row is what the tenant set. This is what Meta is doing
 * with it, read from `review_summary`, which the backend derives from Meta's
 * effective_status, ad_review_feedback and issues_info. A rejected ad used
 * to sit in this table as "active" with no way to learn why.
 */

export interface AdReviewSummary {
  key: string;
  label: string;
  tone: "running" | "waiting" | "blocked" | "off";
  detail: string;
  effective_status: string | null;
  reasons: { placement: string; policy: string; reason: string }[];
  issues: { level: string; code: number | null; summary: string; message: string; type: string | null }[];
  synced_at: string | null;
}

const TONE: Record<string, { badge: string; dot: string; Icon: React.ElementType }> = {
  running: { badge: "bg-primary/10 text-primary border-primary/20", dot: "bg-primary", Icon: CheckCircle2 },
  waiting: { badge: "bg-amber-500/10 text-amber-600 border-amber-500/20", dot: "bg-amber-500", Icon: Clock },
  blocked: { badge: "bg-red-500/10 text-red-600 border-red-500/20", dot: "bg-red-500", Icon: AlertTriangle },
  off: { badge: "bg-slate-500/10 text-slate-500 border-slate-500/20", dot: "bg-slate-400", Icon: PauseCircle },
};

const NOT_CHECKED: AdReviewSummary = {
  key: "not_checked",
  label: "Not checked yet",
  tone: "off",
  detail: "Meta has not been asked about this ad yet. Refresh to find out.",
  effective_status: null,
  reasons: [],
  issues: [],
  synced_at: null,
};

/**
 * The three levels share the badge, the dialog and the backend's reading;
 * only the Meta id field and the Ads Manager screen differ.
 */
export type MetaStatusLevel = "ad" | "adset" | "campaign";

const LEVELS: Record<MetaStatusLevel, { idField: string; screen: string; param: string; titleKey: string; title: string }> = {
  ad: { idField: "fb_ad_id", screen: "ads", param: "selected_ad_ids", titleKey: "meta_status_title", title: "What Meta says about this ad" },
  adset: { idField: "fb_adset_id", screen: "adsets", param: "selected_adset_ids", titleKey: "meta_status_title_adset", title: "What Meta says about this ad set" },
  campaign: { idField: "fb_campaign_id", screen: "campaigns", param: "selected_campaign_ids", titleKey: "meta_status_title_campaign", title: "What Meta says about this campaign" },
};

export const AdMetaStatusBadge: React.FC<{ summary?: AdReviewSummary | null; onClick?: () => void }> = ({ summary, onClick }) => {
  const { t } = useTranslation();
  const s = summary || NOT_CHECKED;
  const tone = TONE[s.tone] || TONE.off;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      className="group inline-flex items-center gap-1.5 text-left"
      title={t("meta_status", "Meta status")}
    >
      <Badge className={cn("font-bold px-2.5 py-0.5 gap-1.5 cursor-pointer group-hover:opacity-80 transition-opacity", tone.badge)}>
        <span className={cn("w-1.5 h-1.5 rounded-full", tone.dot)} />
        {t(`ad_status_${s.key}`, s.label)}
      </Badge>
      <Info size={13} className="text-slate-300 group-hover:text-slate-500 transition-colors shrink-0" />
    </button>
  );
};

export const AdMetaStatusModal: React.FC<{ item: any | null; level?: MetaStatusLevel; onClose: () => void }> = ({ item, level = "ad", onClose }) => {
  const { t } = useTranslation();
  const def = LEVELS[level] || LEVELS.ad;
  const summary: AdReviewSummary = item?.review_summary || NOT_CHECKED;
  const tone = TONE[summary.tone] || TONE.off;
  const Icon = tone.Icon;

  // Deep link into Meta's own screen for the appeal or the fix Meta wants
  // done there (billing, for one).
  const actId = String(item?.ad_account_id || "").replace(/^act_/, "");
  const metaId = item?.[def.idField];
  const adsManagerUrl =
    actId && metaId ? `https://adsmanager.facebook.com/adsmanager/manage/${def.screen}?act=${actId}&${def.param}=${metaId}` : null;

  return (
    <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg! max-w-[calc(100%-2rem)]! gap-0! dark:bg-(--card-color) p-0! overflow-hidden border-none shadow rounded-lg flex flex-col max-h-[90vh]">
        <DialogHeader className="p-6 pb-4 bg-slate-50/50 dark:bg-(--card-color) gap-1">
          <DialogTitle className="text-xl font-bold text-slate-800 dark:text-white">
            {t(def.titleKey, def.title)}
          </DialogTitle>
          <DialogDescription className="text-slate-500 font-medium truncate">{item?.name}</DialogDescription>
        </DialogHeader>

        <div className="sm:p-6 p-4 pt-2! space-y-5 overflow-y-auto max-h-[60vh] table-custom-scrollbar">
          <div className={cn("flex items-start gap-3 p-4 rounded-lg border", tone.badge)}>
            <Icon size={20} className="shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="font-bold">{t(`ad_status_${summary.key}`, summary.label)}</p>
              <p className="text-xs font-medium opacity-90 mt-1">{t(`ad_status_detail_${summary.key}`, summary.detail)}</p>
            </div>
          </div>

          {summary.reasons.length > 0 && (
            <section>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t("rejection_reasons", "Why Meta rejected it")}</h4>
              <ul className="space-y-2">
                {summary.reasons.map((r, i) => (
                  <li key={i} className="p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40">
                    <p className="text-sm font-bold text-red-700 dark:text-red-300">{r.policy}</p>
                    {r.reason && <p className="text-xs text-red-700/80 dark:text-red-300/80 mt-1 whitespace-pre-wrap">{r.reason}</p>}
                    <p className="text-[10px] uppercase tracking-wider text-red-400 mt-1.5">
                      {r.placement === "all" ? t("applies_to_all_placements", "All placements") : r.placement}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {summary.issues.length > 0 && (
            <section>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t("delivery_issues", "Problems Meta found")}</h4>
              <ul className="space-y-2">
                {summary.issues.map((issue, i) => (
                  <li key={i} className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40">
                    <p className="text-sm font-bold text-amber-800 dark:text-amber-300">{issue.summary || issue.message}</p>
                    {issue.summary && issue.message && (
                      <p className="text-xs text-amber-800/80 dark:text-amber-300/80 mt-1 whitespace-pre-wrap">{issue.message}</p>
                    )}
                    <p className="text-[10px] uppercase tracking-wider text-amber-500 mt-1.5">
                      {issue.level.toLowerCase()}
                      {issue.code ? ` · ${issue.code}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className="text-[11px] text-slate-400">
            {t("last_checked", "Last checked")}: {summary.synced_at ? formatDateTime(summary.synced_at) : "—"}
            {summary.effective_status && (
              <>
                {" · "}
                <code className="text-[10px]">{summary.effective_status}</code>
              </>
            )}
          </p>
        </div>

        <DialogFooter className="sm:p-6 p-4 pt-0! flex flex-row items-center sm:justify-between gap-3">
          {adsManagerUrl ? (
            <a
              href={adsManagerUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              {t("open_in_ads_manager", "Open in Meta Ads Manager")}
              <ExternalLink size={13} />
            </a>
          ) : (
            <span />
          )}
          <Button
            variant="outline"
            onClick={onClose}
            className="rounded-lg h-11 font-semibold border-slate-200 dark:border-(--card-border-color) hover:bg-slate-100 dark:hover:bg-(--table-hover)"
          >
            {t("close", "Close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
