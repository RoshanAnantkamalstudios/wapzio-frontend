"use client";

import { Button } from "@/src/elements/ui/button";
import { Skeleton } from "@/src/elements/ui/skeleton";
import {
  useGetSpendQuery,
  useRefreshSpendMutation,
} from "@/src/redux/api/spendApi";
import { ExternalLink, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

const CATEGORY_LABELS: Record<string, string> = {
  marketing: "Marketing",
  utility: "Utility",
  authentication: "Authentication",
  authentication_international: "Authentication (Intl)",
  service: "Service (free)",
  referral_conversion: "Referral conversion",
  unknown: "Other",
};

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

const MetaSpendCard = () => {
  const { t } = useTranslation();
  const { data, isLoading, isFetching } = useGetSpendQuery();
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
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
          {t("meta_spend_label", "WhatsApp Message Charges (Meta)")}
        </p>
        <div className="flex items-center gap-2">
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
            href="https://business.facebook.com/billing_hub/payment_activity"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            {t("spend_billing_hub_link", "Meta Billing Hub")}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      <div className="rounded-xl border border-slate-100 dark:border-(--card-border-color) bg-slate-50/50 dark:bg-(--card-color) p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 mb-1">
              {t("spend_month_total", "Estimated charges this month (excl. tax)")}
            </p>
            <p className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">
              {formatMoney(spend?.total_cost || 0, spend?.currency || null)}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              {spend?.total_volume || 0}{" "}
              {t("spend_billable_msgs", "billable messages")}
              {spend?.free_service_volume
                ? ` · ${spend.free_service_volume} ${t("spend_free_service", "free service messages")}`
                : ""}
            </p>
          </div>

          {spend && spend.by_category.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {spend.by_category.map((c) => (
                <div
                  key={c.category}
                  className="rounded-lg bg-white dark:bg-(--page-body-bg) border border-slate-100 dark:border-(--card-border-color) px-4 py-2.5 min-w-[120px]"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {CATEGORY_LABELS[c.category] || c.category}
                  </p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {formatMoney(c.cost, spend.currency)}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {c.volume} {t("spend_msgs", "msgs")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="text-[10px] text-slate-400 mt-4">
          {t(
            "spend_disclaimer",
            "Amounts come from Meta's analytics for your WhatsApp Business Account and may differ slightly from your final invoice. Taxes are not included.",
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
    </div>
  );
};

export default MetaSpendCard;
