"use client";

import {
  CONVERSION_LOCATIONS,
  META_OBJECTIVES,
  MetaObjective,
  toMetaObjective,
} from "@/src/data/facebook";
import { cn } from "@/src/lib/utils";
import {
  Check,
  ClipboardList,
  ExternalLink,
  Lock,
  Megaphone,
  MessageSquareHeart,
  MousePointerClick,
  ShoppingBag,
  Smartphone,
} from "lucide-react";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

/**
 * The campaign-objective picker, laid out the way Ads Manager lays it out:
 * the objectives down the left, and on the right what the highlighted one
 * does and what it is good for, in Meta's own words.
 *
 * Every objective Meta lists is shown, so a client who knows Ads Manager
 * finds the same six. The ones Wapzio cannot build (App promotion) or that
 * the plan does not include (Leads without the lead module) can still be
 * looked at — clicking shows their panel and the reason — but cannot be
 * chosen, so a campaign is never started down a road that ends in a refusal.
 */

const ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  OUTCOME_AWARENESS: Megaphone,
  OUTCOME_TRAFFIC: MousePointerClick,
  OUTCOME_ENGAGEMENT: MessageSquareHeart,
  OUTCOME_LEADS: ClipboardList,
  OUTCOME_APP_PROMOTION: Smartphone,
  OUTCOME_SALES: ShoppingBag,
};

interface ObjectivePickerProps {
  value?: string | null;
  onChange: (value: string) => void;
  /** Objective value → why it cannot be chosen (on top of `unsupported`). */
  blocked?: Record<string, string>;
  /** An existing campaign: Meta does not allow the objective to change. */
  locked?: boolean;
  hasError?: boolean;
}

const whereItSends = (objective: MetaObjective, t: (k: string, d: string) => string) => {
  const names = objective.locations.map((l) => CONVERSION_LOCATIONS[l.value].label);
  if (!names.length || (names.length === 1 && objective.locations[0].value === "NONE")) {
    return t("objective_sends_nowhere", "Shows the ad; it does not send people anywhere.");
  }
  return `${t("objective_sends_to", "In Wapzio this sends people to")}: ${names.join(` ${t("or", "or")} `)}.`;
};

const ObjectivePicker: React.FC<ObjectivePickerProps> = ({
  value,
  onChange,
  blocked = {},
  locked = false,
  hasError = false,
}) => {
  const { t } = useTranslation();
  const selected = toMetaObjective(value);

  // Clicking an objective that cannot be chosen still shows its panel, so the
  // reason is read where the choice was attempted rather than in a tooltip.
  const [peek, setPeek] = useState<string | null>(null);
  const shown =
    META_OBJECTIVES.find((o) => o.value === (peek || selected)) || META_OBJECTIVES[0];
  const ShownIcon = ICONS[shown.value] || Megaphone;

  const reasonFor = (o: MetaObjective) => o.unsupported || blocked[o.value] || null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] gap-4 lg:gap-6 items-start">
      <div
        role="radiogroup"
        aria-label={t("campaign_objective", "Campaign objective")}
        className={cn(
          "grid gap-2 rounded-lg",
          hasError && "ring-2 ring-red-500/40 p-1",
        )}
      >
        {META_OBJECTIVES.map((o) => {
          const Icon = ICONS[o.value] || Megaphone;
          const isSelected = o.value === selected;
          const isShown = o.value === shown.value;
          const reason = reasonFor(o);
          const disabled = locked ? !isSelected : !!reason;

          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-disabled={disabled || locked}
              onClick={() => {
                if (locked) return;
                if (reason) {
                  setPeek(o.value);
                  return;
                }
                setPeek(null);
                onChange(o.value);
              }}
              className={cn(
                "group relative flex items-center gap-3 w-full text-left rounded-xl border px-3 py-2.5 sm:px-3.5 sm:py-3 transition-all",
                "bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)",
                isSelected
                  ? "border-primary ring-2 ring-primary/20 bg-primary/5 dark:bg-primary/10"
                  : disabled
                    ? "opacity-70 cursor-default"
                    : "hover:border-primary/50 hover:shadow-sm cursor-pointer",
                !isSelected && isShown && "border-primary/40",
                locked && !isSelected && "opacity-40 cursor-not-allowed",
              )}
            >
              <span
                className={cn(
                  "flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg transition-colors",
                  isSelected
                    ? "bg-primary text-white"
                    : "bg-slate-100 dark:bg-(--card-color) text-slate-600 dark:text-slate-300 group-hover:bg-primary/10 group-hover:text-primary",
                )}
              >
                <Icon size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {o.label}
                  </span>
                  {reason && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-(--card-color) px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      <Lock size={10} />
                      {o.unsupported
                        ? t("ads_manager_only", "Ads Manager only")
                        : t("not_in_plan", "Not in your plan")}
                    </span>
                  )}
                </span>
                <span className="block text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                  {o.tagline}
                </span>
              </span>
              {isSelected && (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                  <Check size={12} strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--card-color) p-5 sm:p-6 lg:sticky lg:top-4">
        <div className="flex flex-col items-center text-center">
          <div
            className={cn(
              "flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full",
              "bg-gradient-to-br from-primary/15 to-primary/35 text-primary",
            )}
          >
            <ShownIcon size={46} />
          </div>
          <h4 className="mt-4 text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100">
            {shown.label}
          </h4>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xs">
            {shown.description}
          </p>
        </div>

        <div className="mt-5">
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t("good_for", "Good for")}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {shown.good_for.map((g) => (
              <span
                key={g}
                className="rounded-md bg-white dark:bg-(--page-body-bg) border border-slate-200 dark:border-(--card-border-color) px-2 py-1 text-[11px] sm:text-xs text-slate-700 dark:text-slate-300"
              >
                {g}
              </span>
            ))}
          </div>
        </div>

        {reasonFor(shown) ? (
          <div className="mt-5 flex gap-2 rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 p-3">
            <Lock size={14} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300">
              <p>{reasonFor(shown)}</p>
              {shown.unsupported && (
                <a
                  href="https://adsmanager.facebook.com/adsmanager/manage/campaigns"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                >
                  {t("open_ads_manager", "Open Ads Manager")}
                  <ExternalLink size={11} />
                </a>
              )}
            </div>
          </div>
        ) : (
          <p className="mt-5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200/70 dark:border-(--card-border-color) pt-3">
            {whereItSends(shown, t)}
          </p>
        )}

        {locked && (
          <p className="mt-3 flex items-start gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
            <Lock size={12} className="mt-0.5 shrink-0" />
            {t(
              "objective_locked_hint",
              "Meta does not allow the objective to change once a campaign exists. Create a new campaign for a different objective.",
            )}
          </p>
        )}
      </div>
    </div>
  );
};

export default ObjectivePicker;
