/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  BID_STRATEGY_OPTIONS,
  BUYING_TYPES,
  SPECIAL_AD_CATEGORY_OPTIONS,
} from "@/src/data/facebook";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import { useFeatureAccess } from "@/src/hooks/useFeatureAccess";
import { cn } from "@/src/lib/utils";
import { useGetFacebookPagesQuery } from "@/src/redux/api/facebookApi";
import { Switch } from "@/src/elements/ui/switch";
import { useFormikContext } from "formik";
import { Gauge, Info, ShieldAlert, Target } from "lucide-react";
import React, { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import ObjectivePicker from "./ObjectivePicker";

interface Step1CampaignProps {
  /** Editing a campaign that already exists on Meta: the objective is fixed. */
  objectiveLocked?: boolean;
}

const Step1Campaign: React.FC<Step1CampaignProps> = ({ objectiveLocked = false }) => {
  const { t } = useTranslation();
  const { isFeatureEnabled } = useFeatureAccess();
  const { values, errors, touched, setFieldValue, handleBlur } =
    useFormikContext<any>();

  // An older campaign opened for editing carries a lifetime budget but no
  // budget_type, so the amount already stored decides which tab is shown.
  const budgetType: "daily" | "lifetime" =
    values?.budget_type || (values?.lifetime_budget ? "lifetime" : "daily");
  const isLifetime = budgetType === "lifetime";
  const budgetField = isLifetime ? "lifetime_budget" : "daily_budget";

  // Meta takes a list, but an ad belongs to one category in practice and a
  // single choice is far easier to get right than a multi-select nobody reads.
  const category: string = values?.special_ad_categories?.[0] || "NONE";
  const activeCategory = SPECIAL_AD_CATEGORY_OPTIONS.find((o) => o.value === category);

  const bidStrategy: string = values?.bid_strategy || "LOWEST_COST_WITHOUT_CAP";
  const activeBid = BID_STRATEGY_OPTIONS.find((o) => o.value === bidStrategy);

  // Leads needs the lead-form module. The card stays visible so the list
  // matches Ads Manager, and says why it cannot be chosen.
  const blockedObjectives = useMemo(() => {
    const out: Record<string, string> = {};
    if (!isFeatureEnabled("facebook_lead")) {
      out.OUTCOME_LEADS = t(
        "objective_leads_not_in_plan",
        "Lead forms are not part of your plan. Upgrade to run Leads campaigns, or choose Engagement to send people to WhatsApp.",
      );
    }
    return out;
  }, [isFeatureEnabled, t]);

  const buyingType: string = values?.buying_type || "AUCTION";
  const activeBuying = BUYING_TYPES.find((o) => o.value === buyingType);

  const { data: pagesResult, isLoading: isPagesLoading } =
    useGetFacebookPagesQuery({ page: 1, limit: 100 });

  const pages = useMemo(
    () => (Array.isArray(pagesResult?.data) ? pagesResult.data : []),
    [pagesResult],
  );

  // The ad runs FROM a page, so there is nothing to ask when there is only one.
  // A page the tenant marked default wins over sync order.
  useEffect(() => {
    if (values?.fb_page_id || pages.length === 0) return;
    const preselect =
      pages.find((p: any) => p.is_default) ||
      (pages.length === 1 ? pages[0] : null);
    if (preselect) setFieldValue("fb_page_id", preselect._id);
  }, [pages, values?.fb_page_id, setFieldValue]);

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex flex-col gap-1 mb-4 sm:mb-6">
        <div className="flex items-center gap-2 text-primary dark:text-primary">
          <Info size={18} className="sm:w-5 sm:h-5" />
          <h2 className="text-lg sm:text-xl font-bold">{t("campaign_info")}</h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          {t("campaign_info_desc")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        <div className="space-y-2.5 md:col-span-2" data-field="fb_page_id">
          <Label
            htmlFor="fb_page_id"
            className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300"
          >
            {t("facebook_page", "Facebook Page")}{" "}
            <span className="text-red-500">*</span>
          </Label>
          <Select
            value={values?.fb_page_id || ""}
            onValueChange={(val) => setFieldValue("fb_page_id", val)}
            disabled={isPagesLoading || pages.length === 0}
          >
            <SelectTrigger
              className={cn(
                "h-10 sm:h-11 py-5 sm:py-5.5 mb-0! bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) focus:ring-2 focus:ring-emerald-600/20 transition-all text-sm sm:text-base",
                touched.fb_page_id && errors.fb_page_id
                  ? "border-red-500 bg-red-50/10"
                  : "",
              )}
            >
              <SelectValue
                placeholder={
                  isPagesLoading
                    ? t("loading", "Loading...")
                    : t("select_facebook_page", "Select a Facebook Page")
                }
              />
            </SelectTrigger>
            <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) max-h-72">
              {pages.map((pg: any) => (
                <SelectItem
                  className="dark:hover:bg-(--table-hover) text-sm"
                  key={pg._id}
                  value={pg._id}
                >
                  {pg.page_name || pg.page_id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!isPagesLoading && pages.length === 0 && (
            <p className="text-[10px] sm:text-xs text-amber-600 dark:text-amber-500 mt-1 font-medium">
              {t(
                "no_facebook_page_connected",
                "No Facebook Page is connected. Connect one under Facebook Connect before creating a campaign.",
              )}
            </p>
          )}
          {touched.fb_page_id && errors.fb_page_id && (
            <p className="text-[10px] sm:text-xs text-red-500 mt-1 font-medium">
              {errors.fb_page_id as string}
            </p>
          )}
        </div>

        <div className="space-y-2.5" data-field="name">
          <Label
            htmlFor="name"
            className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300"
          >
            {t("campaign_name")} <span className="text-red-500">*</span>
          </Label>
          <Input
            id="name"
            name="name"
            placeholder={t("enter_campaign_name")}
            value={values?.name || ""}
            onChange={(e) => setFieldValue("name", e.target.value)}
            onBlur={handleBlur}
            className={cn(
              "h-10 sm:h-11 bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-primary/20 transition-all text-sm sm:text-base",
              touched.name && errors.name ? "border-red-500 bg-red-50/10" : "",
            )}
          />
          {touched.name && errors.name && (
            <p className="text-[10px] sm:text-xs text-red-500 mt-1 font-medium">
              {errors.name as string}
            </p>
          )}
        </div>

        {/* Buying type, in the same place Ads Manager asks for it. Only
            Auction can be built; Reservation is listed so the choice reads
            the same as Meta's, and says where to go for one. */}
        <div className="space-y-2.5">
          <Label
            htmlFor="buying_type"
            className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300"
          >
            {t("buying_type", "Buying type")}
          </Label>
          <Select
            value={buyingType}
            onValueChange={(val) => setFieldValue("buying_type", val)}
            disabled={objectiveLocked}
          >
            <SelectTrigger
              id="buying_type"
              className="h-10 sm:h-11 py-5 sm:py-5.5 mb-0! bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) focus:ring-2 focus:ring-primary/20 transition-all text-sm sm:text-base"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
              {BUYING_TYPES.map((opt) => (
                <SelectItem
                  className="dark:hover:bg-(--table-hover) text-sm"
                  key={opt.value}
                  value={opt.value}
                  disabled={!opt.supported}
                >
                  {opt.label}
                  {!opt.supported && (
                    <span className="ml-2 text-[10px] text-slate-400">
                      {t("ads_manager_only", "Ads Manager only")}
                    </span>
                  )}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-[10px] sm:text-xs text-slate-400">{activeBuying?.note}</p>
        </div>
      </div>

      {/* The objective, laid out as Ads Manager lays it out: every objective
          Meta lists, what each is good for, and a lock on the ones Wapzio
          cannot build. What the ad set may optimise for and where the ad
          sends people follow from this choice on the next step. */}
      <div
        className="p-4 sm:p-6 rounded-lg border border-slate-200/60 dark:border-(--card-border-color) bg-slate-50/30 dark:bg-(--card-color) space-y-4"
        data-field="objective"
      >
        <div className="flex items-start gap-3">
          <Target size={16} className="mt-0.5 text-primary shrink-0" />
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
              {t("choose_campaign_objective", "Choose a campaign objective")}{" "}
              <span className="text-red-500">*</span>
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
              {t(
                "choose_campaign_objective_desc",
                "Tell Meta what result you want the campaign to optimise for. The options on the next steps follow from this.",
              )}
            </p>
          </div>
        </div>
        <ObjectivePicker
          value={values?.objective}
          onChange={(val) => setFieldValue("objective", val)}
          blocked={blockedObjectives}
          locked={objectiveLocked}
          hasError={!!(touched.objective && errors.objective)}
        />
        {touched.objective && errors.objective && (
          <p className="text-[10px] sm:text-xs text-red-500 mt-1 font-medium">
            {errors.objective as string}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        <div className="space-y-2.5">
          <Label className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
            {t("budget_type", "Budget type")}
          </Label>
          <div className="flex gap-2">
            {(["daily", "lifetime"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  // Meta takes one or the other, so choosing a type clears
                  // whatever was typed into the one being left behind.
                  setFieldValue("budget_type", type);
                  setFieldValue(
                    type === "daily" ? "lifetime_budget" : "daily_budget",
                    "",
                  );
                }}
                className={cn(
                  "flex-1 h-10 sm:h-11 rounded-lg border text-xs sm:text-sm font-bold transition-all",
                  budgetType === type
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg) text-slate-500 hover:border-slate-300",
                )}
              >
                {type === "daily"
                  ? t("daily_budget", "Daily budget")
                  : t("lifetime_budget", "Lifetime budget")}
              </button>
            ))}
          </div>
          <p className="text-[10px] sm:text-xs text-slate-400">
            {isLifetime
              ? t(
                  "lifetime_budget_hint",
                  "The total Meta may spend. Needs an end date on the ad set.",
                )
              : t("daily_budget_hint", "The most Meta may spend each day.")}
          </p>
        </div>

        <div className="space-y-2.5" data-field={budgetField}>
          <Label
            htmlFor={budgetField}
            className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300"
          >
            {isLifetime ? t("lifetime_budget", "Lifetime budget") : t("daily_budget")}{" "}
            ({t("amount_in_currency")}){" "}
            <span className="text-red-500">*</span>
          </Label>
          <div className="relative">
            <Input
              id={budgetField}
              name={budgetField}
              type="number"
              placeholder={isLifetime ? "e.g. 5000" : "e.g. 100"}
              value={values?.[budgetField] || ""}
              onChange={(e) => setFieldValue(budgetField, e.target.value)}
              onBlur={handleBlur}
              className={cn(
                "h-10 sm:h-11 bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) focus:ring-2 focus:ring-primary/20 transition-all pl-10 text-sm sm:text-base",
                (touched as any)[budgetField] && (errors as any)[budgetField]
                  ? "border-red-500 bg-red-50/10"
                  : "",
              )}
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm sm:text-base">
              ₹
            </span>
          </div>
          {(touched as any)[budgetField] && (errors as any)[budgetField] && (
            <p className="text-[10px] sm:text-xs text-red-500 mt-1 font-medium">
              {(errors as any)[budgetField] as string}
            </p>
          )}
        </div>
      </div>

      {/* Campaign Budget Optimisation. On by default, which is what this
          wizard has always done; turning it off moves the budget onto each
          ad set, where Meta then expects to find it. */}
      <div className="flex items-start justify-between gap-4 p-4 rounded-lg border border-slate-200/60 dark:border-(--card-border-color) bg-slate-50/30 dark:bg-(--card-color)">
        <div className="min-w-0">
          <Label className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
            {t("share_budget_across_ad_sets", "Share this budget across all ad sets")}
          </Label>
          <p className="text-[10px] sm:text-xs text-slate-400 mt-1">
            {values?.is_cbo === false
              ? t(
                  "cbo_off_hint",
                  "Off — each ad set carries its own budget, set on the next step.",
                )
              : t(
                  "cbo_on_hint",
                  "On — Meta moves the budget to whichever ad set is performing best.",
                )}
          </p>
        </div>
        <Switch
          checked={values?.is_cbo !== false}
          onCheckedChange={(checked) => {
            setFieldValue("is_cbo", checked);
            // Turning sharing off moves the budget to the ad set. Leaving the
            // campaign amount behind would store a number Meta is not given
            // and the campaign list would then report a budget it has not got.
            if (!checked) {
              setFieldValue("daily_budget", "");
              setFieldValue("lifetime_budget", "");
            }
          }}
        />
      </div>

      {/* Special Ad Category. Required by law in several countries for
          housing, employment, credit and political ads, and Meta restricts
          targeting once one is declared. Wapzio always sent an empty list,
          which answered "none of the above" for advertisers nobody had
          asked. */}
      <div className="p-4 sm:p-6 rounded-lg border border-slate-200/60 dark:border-(--card-border-color) bg-slate-50/30 dark:bg-(--card-color) space-y-5">
        <div className="flex items-center gap-3">
          <ShieldAlert size={16} className="text-primary" />
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
            {t("special_ad_category", "Special ad category")}
          </h3>
        </div>

        <div className="space-y-2.5">
          <Select
            value={category}
            onValueChange={(val) => {
              setFieldValue("special_ad_categories", val === "NONE" ? [] : [val]);
              if (val !== "ISSUES_ELECTIONS_POLITICS") {
                setFieldValue("special_ad_category_country", "");
              }
            }}
          >
            <SelectTrigger className="h-10 sm:h-11 w-full bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SPECIAL_AD_CATEGORY_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-[10px] sm:text-xs text-slate-400">{activeCategory?.note}</p>
        </div>

        {category === "ISSUES_ELECTIONS_POLITICS" && (
          <div className="space-y-2.5">
            <Label className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
              {t("category_country", "Country the ad runs in")}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              placeholder="IN"
              maxLength={2}
              value={values?.special_ad_category_country || ""}
              onChange={(e) =>
                setFieldValue(
                  "special_ad_category_country",
                  e.target.value.toUpperCase().slice(0, 2),
                )
              }
              className="h-10 sm:h-11 w-28 bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) uppercase"
            />
            <p className="text-[10px] sm:text-xs text-slate-400">
              {t("category_country_hint", "Two-letter country code, e.g. IN for India.")}
            </p>
          </div>
        )}

        {category !== "NONE" && (
          <div className="flex gap-2.5 p-3 rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
            <ShieldAlert size={14} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300">
              {t(
                "category_restricts_hint",
                "Meta restricts these ads: no age or gender targeting, a wider minimum radius around a city, and most detailed targeting switched off. The next step locks those fields.",
              )}
            </p>
          </div>
        )}
      </div>

      {/* Bidding. Always sent as "lowest cost" until now, which gives the
          client no ceiling on what a result may cost. */}
      <div className="p-4 sm:p-6 rounded-lg border border-slate-200/60 dark:border-(--card-border-color) bg-slate-50/30 dark:bg-(--card-color) space-y-5">
        <div className="flex items-center gap-3">
          <Gauge size={16} className="text-primary" />
          <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
            {t("bidding", "Bidding")}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          <div className="space-y-2.5">
            <Label className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
              {t("bid_strategy", "Bid strategy")}
            </Label>
            <Select
              value={bidStrategy}
              onValueChange={(val) => {
                setFieldValue("bid_strategy", val);
                const next = BID_STRATEGY_OPTIONS.find((o) => o.value === val);
                if (!next?.needsAmount) setFieldValue("bid_amount", "");
              }}
            >
              <SelectTrigger className="h-10 sm:h-11 w-full bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BID_STRATEGY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[10px] sm:text-xs text-slate-400">{activeBid?.note}</p>
          </div>

          {activeBid?.needsAmount && (
            <div className="space-y-2.5">
              <Label className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
                {activeBid.amountLabel} <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="e.g. 50"
                  value={values?.bid_amount || ""}
                  onChange={(e) => setFieldValue("bid_amount", e.target.value)}
                  className="h-10 sm:h-11 bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) pl-10"
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                  ₹
                </span>
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            <Label className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
              {t("spend_cap", "Total spend cap")}{" "}
              <span className="font-medium text-[10px] text-slate-400">
                {t("optional", "optional")}
              </span>
            </Label>
            <div className="relative">
              <Input
                type="number"
                placeholder={t("no_cap", "No cap")}
                value={values?.spend_cap || ""}
                onChange={(e) => setFieldValue("spend_cap", e.target.value)}
                className="h-10 sm:h-11 bg-slate-50/50 dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) pl-10"
              />
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                ₹
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-400">
              {t("spend_cap_hint", "The most Meta may ever spend on this campaign, whatever the daily budget.")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Step1Campaign;
