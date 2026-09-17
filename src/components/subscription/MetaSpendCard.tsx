"use client";

import { Button } from "@/src/elements/ui/button";
import { Skeleton } from "@/src/elements/ui/skeleton";
import {
  type SpendCategory,
  useGetSpendQuery,
  useRefreshSpendMutation,
} from "@/src/redux/api/spendApi";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import {
  ExternalLink,
  KeyRound,
  Megaphone,
  MessageCircle,
  RefreshCw,
  Wrench,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

// GST applied on Meta's charges for Indian billing. Meta bills excl. tax;
// the card shows base + GST + total per category so tenants see the real payable.
const GST_PERCENT = 18;

const MAIN_CATEGORIES = [
  {
    key: "authentication",
    label: "Authentication",
    icon: KeyRound,
    accent: "text-blue-500",
    bg: "bg-blue-50 dark:bg-blue-500/10",
  },
  {
    key: "utility",
    label: "Utility",
    icon: Wrench,
    accent: "text-emerald-500",
    bg: "bg-emerald-50 dark:bg-emerald-500/10",
  },
  {
    key: "marketing",
    label: "Marketing",
    icon: Megaphone,
    accent: "text-orange-500",
    bg: "bg-orange-50 dark:bg-orange-500/10",
  },
  // Free-form replies inside the 24-hour window. Meta charges these from
  // 1 Oct 2026, so they count towards the total like any other category.
  {
    key: "service",
    label: "Service",
    icon: MessageCircle,
    accent: "text-violet-500",
    bg: "bg-violet-50 dark:bg-violet-500/10",
  },
] as const;

const formatMoney = (value: number, currency: string | null) => {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      minimumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency || ""} ${value.toFixed(2)}`;
  }
};

type Period = "this_month" | "last_month" | "last_30";

const periodRange = (period: Period): { from?: string; to?: string } => {
  const now = new Date();
  const iso = (d: Date) => d.toISOString();
  if (period === "last_month") {
    const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
    const to = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) - 1);
    return { from: iso(from), to: iso(to) };
  }
  if (period === "last_30") {
    return { from: iso(new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)), to: iso(now) };
  }
  // this_month = backend default (current calendar month), no params needed.
  return {};
};

const MetaSpendCard = () => {
  const { t } = useTranslation();
  const [period, setPeriod] = useState<Period>("this_month");
  const range = useMemo(() => periodRange(period), [period]);
  const { data, isLoading, isFetching } = useGetSpendQuery(range);
  const [refreshSpend, { isLoading: isRefreshing }] = useRefreshSpendMutation();

  const spend = data?.data;

  const handleRefresh = async () => {
    try {
      await refreshSpend().unwrap();
      toast.success(
        t("spend_refresh_success", "Spend data refreshed from Meta"),
      );
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(
        error?.data?.message ||
          t("spend_refresh_error", "Could not refresh spend data"),
      );
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-4 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: MAIN_CATEGORIES.length }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const findCategory = (key: string) =>
    spend?.by_category.find((c) => c.category === key);

  // Auth-international rolls into Authentication for display.
  const authIntl = findCategory("authentication_international");

  // Older backends send only `volume`; treat all of it as billable then.
  const billableOf = (row?: SpendCategory) =>
    row?.billable_volume ?? row?.volume ?? 0;

  const categoryRows = MAIN_CATEGORIES.map((cat) => {
    const row = findCategory(cat.key);
    const withIntl = cat.key === "authentication";
    const base = (row?.cost || 0) + (withIntl ? authIntl?.cost || 0 : 0);
    const volume = billableOf(row) + (withIntl ? billableOf(authIntl) : 0);
    const freeVolume =
      (row?.free_volume || 0) + (withIntl ? authIntl?.free_volume || 0 : 0);
    const gst = (base * GST_PERCENT) / 100;
    return { ...cat, base, volume, freeVolume, gst, total: base + gst };
  });

  const grandBase = categoryRows.reduce((s, c) => s + c.base, 0);
  const grandGst = categoryRows.reduce((s, c) => s + c.gst, 0);
  const grandTotal = grandBase + grandGst;
  const currency = spend?.currency || null;

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
          {t("meta_spend_label", "WhatsApp Message Charges (Meta)")}
        </p>
        <div className="flex items-center gap-2">
          <Select value={period} onValueChange={(v) => setPeriod(v as Period)}>
            <SelectTrigger className="h-8 w-[140px] rounded-lg text-xs font-semibold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="this_month">
                {t("spend_period_this_month", "This month")}
              </SelectItem>
              <SelectItem value="last_month">
                {t("spend_period_last_month", "Last month")}
              </SelectItem>
              <SelectItem value="last_30">
                {t("spend_period_last_30", "Last 30 days")}
              </SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing || isFetching}
            className="h-8 rounded-lg text-xs font-semibold"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 mr-1 ${isRefreshing || isFetching ? "animate-spin" : ""}`}
            />
            {t("spend_refresh_btn", "Refresh")}
          </Button>
          <a
            href={
              spend?.billing_hub_url ||
              "https://business.facebook.com/billing_hub/payment_activity"
            }
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            {t("spend_billing_hub_link", "Meta Billing Hub")}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Per-category cards: Authentication | Utility | Marketing | Service */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {categoryRows.map((cat) => {
          const Icon = cat.icon;
          return (
            <div
              key={cat.key}
              className="rounded-xl border border-slate-100 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5"
            >
              <div className="flex items-center gap-2.5 mb-4">
                <div className={`rounded-lg p-2 ${cat.bg}`}>
                  <Icon className={`h-4 w-4 ${cat.accent}`} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {t(`spend_cat_${cat.key}`, cat.label)}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {cat.volume}{" "}
                    {t("spend_billable_msgs", "billable messages")}
                    {cat.freeVolume > 0 && (
                      <>
                        {" · "}
                        {cat.freeVolume} {t("spend_free_msgs", "free")}
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>{t("spend_base_charge", "Meta charges")}</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {formatMoney(cat.base, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>
                    {t("spend_gst", "GST")} ({GST_PERCENT}%)
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {formatMoney(cat.gst, currency)}
                  </span>
                </div>
                <div className="border-t border-slate-100 dark:border-(--card-border-color) pt-1.5 flex justify-between">
                  <span className="font-bold text-slate-600 dark:text-slate-300">
                    {t("spend_total_incl_gst", "Total (incl. GST)")}
                  </span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">
                    {formatMoney(cat.total, currency)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Overall summary strip */}
      <div className="mt-4 rounded-xl border border-slate-100 dark:border-(--card-border-color) bg-slate-50/50 dark:bg-(--card-color) px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-slate-500">
          <span>
            {period === "this_month"
              ? t("spend_period_this_month", "This month")
              : period === "last_month"
                ? t("spend_period_last_month", "Last month")
                : t("spend_period_last_30", "Last 30 days")}
            :{" "}
            <b className="text-slate-700 dark:text-slate-200">
              {formatMoney(grandBase, currency)}
            </b>{" "}
            + {t("spend_gst", "GST")}{" "}
            <b className="text-slate-700 dark:text-slate-200">
              {formatMoney(grandGst, currency)}
            </b>
          </span>
          {spend?.free_volume ? (
            <span>
              {spend.free_volume}{" "}
              {t("spend_free_messages", "free messages (not charged by Meta)")}
            </span>
          ) : null}
        </div>
        <p className="text-lg font-extrabold text-slate-800 dark:text-slate-100">
          {formatMoney(grandTotal, currency)}
          <span className="text-[10px] font-semibold text-slate-400 ml-1.5">
            {t("spend_total_incl_gst", "Total (incl. GST)")}
          </span>
        </p>
      </div>

      <p className="text-[10px] text-slate-400 mt-3">
        {t(
          "spend_service_charge_note",
          "From 1 October 2026 Meta charges for service replies and for utility templates sent inside the 24-hour window.",
        )}{" "}
        {t(
          "spend_disclaimer_gst",
          "Charges come from Meta's analytics for your WhatsApp Business Account; GST is calculated at 18% for display and may differ slightly from your final Meta invoice.",
        )}
        {spend?.last_synced_at && (
          <>
            {" · "}
            {t("spend_last_synced", "Last synced")}:{" "}
            {new Date(spend.last_synced_at).toLocaleString()}
          </>
        )}
      </p>
    </div>
  );
};

export default MetaSpendCard;
