/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/src/lib/utils";
import { Button } from "@/src/elements/ui/button";
import { Skeleton } from "@/src/elements/ui/skeleton";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Info,
  MinusCircle,
  RotateCw,
  Users,
  XCircle,
} from "lucide-react";

export interface ReviewFinding {
  source: "wapzio" | "meta";
  level: "campaign" | "ad_set" | "ad";
  code: string | number | null;
  title: string;
  message: string;
  hint?: string | null;
  ad_set_index?: number | null;
  ad_index?: number | null;
  fbtrace_id?: string | null;
}

export interface ReviewCheck {
  id: string;
  label: string;
  ran: boolean;
  skipped_reason?: string;
  note?: string | null;
}

export interface ReviewResult {
  ok: boolean;
  checks: ReviewCheck[];
  errors: ReviewFinding[];
  warnings: ReviewFinding[];
  audience: Array<{
    index: number;
    name: string;
    lower: number | null;
    upper: number | null;
    daily: number | null;
    ready: boolean;
  }>;
  plan: any;
}

interface Step4ReviewProps {
  result: ReviewResult | null;
  isChecking: boolean;
  /** Set when the check itself could not run, as opposed to finding problems. */
  checkFailed: string | null;
  onRecheck: () => void;
}

const nf = new Intl.NumberFormat();

const money = (amount: number | null | undefined, currency: string | null) => {
  if (amount === null || amount === undefined) return "—";
  return currency ? `${nf.format(amount)} ${currency}` : nf.format(amount);
};

/** The viewer's own locale and timezone — Meta schedules in the ad account's. */
const dateLabel = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/** "Ad set 2" / "Ad 1 in ad set 2", so a finding can be placed without hunting. */
const whereLabel = (f: ReviewFinding) => {
  if (f.level === "ad" && f.ad_set_index !== null && f.ad_set_index !== undefined) {
    return `Ad ${(f.ad_index ?? 0) + 1} · Ad set ${f.ad_set_index + 1}`;
  }
  if (f.level === "ad_set" && f.ad_set_index !== null && f.ad_set_index !== undefined) {
    return `Ad set ${f.ad_set_index + 1}`;
  }
  return "Campaign";
};

const FindingCard: React.FC<{ finding: ReviewFinding; tone: "error" | "warning" }> = ({ finding, tone }) => (
  <div
    className={cn(
      "rounded-lg border p-3 sm:p-4 flex gap-3",
      tone === "error"
        ? "border-red-200 bg-red-50/60 dark:border-red-900/50 dark:bg-red-950/20"
        : "border-amber-200 bg-amber-50/60 dark:border-amber-900/50 dark:bg-amber-950/20",
    )}
  >
    {tone === "error" ? (
      <XCircle size={18} className="shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
    ) : (
      <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
    )}
    <div className="min-w-0 space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <p className={cn("text-xs sm:text-sm font-bold", tone === "error" ? "text-red-800 dark:text-red-300" : "text-amber-800 dark:text-amber-300")}>
          {finding.title}
        </p>
        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/70 dark:bg-black/20 text-slate-500 dark:text-slate-400">
          {whereLabel(finding)}
        </span>
      </div>
      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 break-words">{finding.message}</p>
      {finding.hint && <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 italic">{finding.hint}</p>}
      {finding.source === "meta" && (
        <p className="text-[10px] text-slate-400 dark:text-slate-500">
          Reported by Meta{finding.code ? ` · code ${finding.code}` : ""}
          {finding.fbtrace_id ? ` · ${finding.fbtrace_id}` : ""}
        </p>
      )}
    </div>
  </div>
);

const Row: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex items-start justify-between gap-4 py-1.5">
    <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 shrink-0">{label}</span>
    <span className="text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-slate-200 text-right break-words">{value}</span>
  </div>
);

export const Step4Review: React.FC<Step4ReviewProps> = ({ result, isChecking, checkFailed, onRecheck }) => {
  const { t } = useTranslation();
  const plan = result?.plan;
  const currency = plan?.currency || null;
  const errors = result?.errors || [];
  const warnings = result?.warnings || [];

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex flex-col gap-1 mb-4 sm:mb-6">
        <div className="flex items-center gap-2 text-primary dark:text-primary">
          <ClipboardCheck size={18} className="sm:w-5 sm:h-5" />
          <h2 className="text-lg sm:text-xl font-bold">{t("review_and_publish", "Review & publish")}</h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          {t("review_step_desc", "Wapzio checks this campaign with Meta before anything is created. Nothing is published until every problem below is cleared.")}
        </p>
      </div>

      {/* Status banner */}
      {isChecking && (
        <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--card-color) p-4 flex items-center gap-3">
          <RotateCw size={18} className="animate-spin text-primary shrink-0" />
          <div>
            <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
              {t("checking_with_meta", "Checking this campaign with Meta")}
            </p>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
              {t("checking_with_meta_desc", "Meta is validating the settings. Nothing is being created.")}
            </p>
          </div>
        </div>
      )}

      {!isChecking && checkFailed && (
        <div className="rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/20 p-4 flex items-start gap-3">
          <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-300">
              {t("could_not_check", "The pre-publish check could not run")}
            </p>
            <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 break-words">{checkFailed}</p>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1">
              {t("could_not_check_desc", "You can try the check again, or publish without it — Meta will then report any problem after the campaign is sent.")}
            </p>
          </div>
          <Button type="button" variant="outline" onClick={onRecheck} className="h-8 text-xs rounded-lg shrink-0">
            <RotateCw size={14} /> {t("check_again", "Check again")}
          </Button>
        </div>
      )}

      {!isChecking && !checkFailed && result && (
        <div
          className={cn(
            "rounded-lg border p-4 flex items-start gap-3",
            result.ok
              ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/50 dark:bg-emerald-950/20"
              : "border-red-200 bg-red-50/60 dark:border-red-900/50 dark:bg-red-950/20",
          )}
        >
          {result.ok ? (
            <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <XCircle size={18} className="shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
          )}
          <div className="min-w-0 flex-1">
            <p
              className={cn(
                "text-xs sm:text-sm font-bold",
                result.ok ? "text-emerald-800 dark:text-emerald-300" : "text-red-800 dark:text-red-300",
              )}
            >
              {result.ok
                ? t("ready_to_publish", "Ready to publish")
                : t("problems_found", "{{count}} problem(s) to fix before publishing", { count: errors.length })}
            </p>
            <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300">
              {result.ok
                ? t("ready_to_publish_desc", "Meta accepted these settings. The campaign will be created paused so you can start it when you are ready.")
                : t("problems_found_desc", "Nothing has been created on Meta. Go back and fix each item below, then check again.")}
            </p>
          </div>
          <Button type="button" variant="outline" onClick={onRecheck} className="h-8 text-xs rounded-lg shrink-0">
            <RotateCw size={14} /> {t("check_again", "Check again")}
          </Button>
        </div>
      )}

      {/* What was checked */}
      {!isChecking && result?.checks?.length ? (
        <div className="rounded-lg border border-slate-200/60 dark:border-(--card-border-color) bg-slate-50/30 dark:bg-(--card-color) p-4 sm:p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-1 h-5 bg-primary rounded-full" />
            <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
              {t("what_was_checked", "What was checked")}
            </h3>
          </div>
          <ul className="space-y-2">
            {result.checks.map((check) => (
              <li key={check.id} className="flex items-start gap-2">
                {check.ran ? (
                  <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <MinusCircle size={14} className="shrink-0 mt-0.5 text-slate-400" />
                )}
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-300">{check.label}</p>
                  {!check.ran && check.skipped_reason && (
                    <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">{check.skipped_reason}</p>
                  )}
                  {check.ran && check.note && (
                    <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">{check.note}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {isChecking && (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-32 w-full rounded-lg" />
        </div>
      )}

      {/* Problems */}
      {errors.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
            {t("must_fix", "Must be fixed")}
          </h3>
          {errors.map((f, i) => (
            <FindingCard key={`e-${i}`} finding={f} tone="error" />
          ))}
        </div>
      )}

      {warnings.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
            {t("worth_knowing", "Worth knowing")}
          </h3>
          {warnings.map((f, i) => (
            <FindingCard key={`w-${i}`} finding={f} tone="warning" />
          ))}
        </div>
      )}

      {/* Audience size */}
      {result?.audience?.length ? (
        <div className="rounded-lg border border-slate-200/60 dark:border-(--card-border-color) bg-slate-50/30 dark:bg-(--card-color) p-4 sm:p-5">
          <div className="flex items-center gap-3 mb-3">
            <Users size={16} className="text-primary" />
            <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
              {t("estimated_audience", "Estimated audience")}
            </h3>
          </div>
          <div className="space-y-2">
            {result.audience.map((a) => (
              <div key={a.index} className="flex items-center justify-between gap-4 border-b border-slate-200/60 dark:border-(--card-border-color) last:border-0 py-2">
                <span className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 truncate">{a.name}</span>
                <span className="text-[11px] sm:text-xs font-bold text-slate-800 dark:text-slate-200 shrink-0">
                  {a.lower !== null && a.upper !== null
                    ? `${nf.format(a.lower)} – ${nf.format(a.upper)}`
                    : t("not_available", "Not available")}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-3 flex items-start gap-1.5">
            <Info size={12} className="shrink-0 mt-0.5" />
            {t("audience_estimate_note", "Meta's own estimate of people it could reach each month. It is a range, not a promise.")}
          </p>
        </div>
      ) : null}

      {/* Exactly what will be sent */}
      {plan && (
        <div className="rounded-lg border border-slate-200/60 dark:border-(--card-border-color) bg-slate-50/30 dark:bg-(--card-color) p-4 sm:p-5 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-1 h-5 bg-primary rounded-full" />
            <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
              {t("what_will_be_sent", "What will be sent to Meta")}
            </h3>
          </div>

          <div className="divide-y divide-slate-200/60 dark:divide-(--card-border-color)">
            <Row label={t("ad_account", "Ad account")} value={plan.ad_account_name || "—"} />
            <Row label={t("facebook_page", "Facebook Page")} value={plan.page_name || "—"} />
            <Row label={t("buying_type", "Buying type")} value={plan.buying_type_label || "Auction"} />
            <Row label={t("campaign_objective", "Objective")} value={plan.objective_label} />
            <Row
              label={t("budget", "Budget")}
              value={
                plan.budget_owner !== "campaign"
                  ? t("set_per_ad_set", "Set on each ad set")
                  : plan.lifetime_budget
                    ? `${money(plan.lifetime_budget, currency)} ${t("in_total", "in total")} · ${t("shared_across_ad_sets", "shared across ad sets")}`
                    : `${money(plan.daily_budget, currency)} / ${t("day", "day")} · ${t("shared_across_ad_sets", "shared across ad sets")}`
              }
            />
            <Row
              label={t("bid_strategy", "Bid strategy")}
              value={
                plan.bid_amount
                  ? `${plan.bid_strategy_label} · ${money(plan.bid_amount, currency)}`
                  : plan.bid_strategy_label
              }
            />
            {plan.spend_cap ? (
              <Row label={t("spend_cap", "Total spend cap")} value={money(plan.spend_cap, currency)} />
            ) : null}
            <Row label={t("status_on_create", "Created as")} value={t("paused_you_start_it", "Paused — you start it when ready")} />
            <Row
              label={t("special_ad_category", "Special ad category")}
              value={
                plan.special_ad_category_labels?.length
                  ? `${plan.special_ad_category_labels.join(", ")}${plan.special_ad_category_country ? ` · ${plan.special_ad_category_country}` : ""}`
                  : t("none_declared", "None declared")
              }
            />
          </div>

          {(plan.ad_sets || []).map((aset: any) => (
            <div key={aset.index} className="rounded-lg border border-slate-200/60 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg) p-3 sm:p-4">
              <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">
                {aset.name || `${t("ad_set", "Ad set")} ${aset.index + 1}`}
              </p>
              <div className="divide-y divide-slate-200/60 dark:divide-(--card-border-color)">
                {aset.budget_owner === "ad_set" && aset.lifetime_budget ? (
                  <Row label={t("lifetime_budget", "Lifetime budget")} value={`${money(aset.lifetime_budget, currency)} ${t("in_total", "in total")}`} />
                ) : null}
                {aset.budget_owner === "ad_set" && !aset.lifetime_budget && (
                  <Row label={t("daily_budget", "Daily budget")} value={`${money(aset.daily_budget, currency)} / ${t("day", "day")}`} />
                )}
                <Row
                  label={t("schedule", "Schedule")}
                  value={
                    aset.start_time || aset.end_time
                      ? `${aset.start_time ? dateLabel(aset.start_time) : t("starts_immediately", "Starts immediately")} → ${aset.end_time ? dateLabel(aset.end_time) : t("runs_until_stopped", "Runs until you stop it")}`
                      : t("runs_until_stopped", "Runs until you stop it")
                  }
                />
                <Row label={t("devices", "Devices")} value={(aset.device_platforms || []).join(", ") || "—"} />
                <Row label={t("conversion_location", "Conversion location")} value={aset.conversion_location_label || aset.destination_type || t("none", "None")} />
                <Row label={t("performance_goal", "Performance goal")} value={aset.optimization_goal_label || aset.optimization_goal} />
                <Row label={t("age", "Age")} value={`${aset.age_min} – ${aset.age_max}`} />
                <Row
                  label={t("review_locations", "Locations")}
                  value={
                    [
                      ...(aset.countries || []),
                      ...(aset.regions || []).map((r: any) => r.name),
                      ...(aset.cities || []).map((c: any) => `${c.name} +${c.radius}km`),
                    ].join(", ") || "—"
                  }
                />
                <Row label={t("platforms", "Platforms")} value={(aset.publisher_platforms || []).join(", ") || "—"} />
                {aset.interests?.length ? (
                  <Row label={t("interests", "Interests")} value={aset.interests.join(", ")} />
                ) : null}
                {aset.detailed_targeting?.length ? (
                  <Row
                    label={t("detailed_targeting", "Behaviours & Demographics")}
                    value={aset.detailed_targeting.map((d: any) => d.name).join(", ")}
                  />
                ) : null}
                {aset.languages?.length ? (
                  <Row label={t("language_targeting", "Languages")} value={aset.languages.join(", ")} />
                ) : null}
                {aset.custom_audiences?.length ? (
                  <Row label={t("custom_audiences_review", "Audiences")} value={aset.custom_audiences.map((a: any) => a.name).join(", ")} />
                ) : null}
                {aset.excluded_custom_audiences?.length ? (
                  <Row label={t("excluded_audiences_review", "Excluded audiences")} value={aset.excluded_custom_audiences.map((a: any) => a.name).join(", ")} />
                ) : null}
                {(aset.excluded?.countries?.length || aset.excluded?.regions?.length || aset.excluded?.cities?.length) ? (
                  <Row
                    label={t("exclude_locations", "Excluded")}
                    value={[
                      ...(aset.excluded.countries || []),
                      ...(aset.excluded.regions || []).map((r: any) => r.name),
                      ...(aset.excluded.cities || []).map((c: any) => `${c.name} +${c.radius}km`),
                    ].join(", ")}
                  />
                ) : null}
                {aset.placements &&
                  Object.entries(aset.placements as Record<string, string[]>)
                    .filter(([, list]) => list?.length)
                    .map(([platform, list]) => (
                      <Row
                        key={platform}
                        label={`${platform[0].toUpperCase()}${platform.slice(1)} ${t("placements", "placements").toLowerCase()}`}
                        value={list.join(", ")}
                      />
                    ))}
              </div>

              {(aset.ads || []).map((ad: any) => (
                <div key={ad.index} className="mt-3 pt-3 border-t border-dashed border-slate-200 dark:border-(--card-border-color)">
                  <p className="text-[11px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {ad.name || `${t("ad", "Ad")} ${ad.index + 1}`} · {ad.creative_type}
                  </p>
                  <div className="divide-y divide-slate-200/60 dark:divide-(--card-border-color)">
                    <Row label={t("headline", "Headline")} value={ad.headline || "—"} />
                    <Row label={t("primary_text", "Message")} value={ad.primary_text || "—"} />
                    <Row label={t("review_media", "Media")} value={ad.media_count ? `${ad.media_count}` : t("none", "None")} />
                    {ad.lead_gen_form_id && <Row label={t("lead_form", "Lead form")} value={ad.lead_gen_form_id} />}
                    {ad.automation !== "none" && <Row label={t("automation", "Automation")} value={ad.automation} />}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Step4Review;
