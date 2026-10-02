"use client";

import { RETARGET_FAILED_MIN_DELAY_HOURS } from "@/src/components/campaigns/wizard/utils/validation";
import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import {
  useGetCampaignRetargetsQuery,
  useRunRetargetRuleMutation,
} from "@/src/redux/api/campaignApi";
import { RetargetRule } from "@/src/types/components";
import { cn, formatDate } from "@/src/utils";
import { Loader2, Play, Repeat2 } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

const STATUS_STYLES: Record<string, string> = {
  pending:
    "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-900/40 dark:border-slate-800",
  processing:
    "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/30 dark:border-blue-900/50",
  fired:
    "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900/50",
  skipped:
    "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/30 dark:border-amber-900/50",
  failed:
    "bg-red-50 text-red-600 border-red-200 dark:bg-red-950/30 dark:border-red-900/50",
};

export const OverviewRetargets = ({ campaignId }: { campaignId: string }) => {
  const { t } = useTranslation();
  const { data, isLoading } = useGetCampaignRetargetsQuery(campaignId);
  const [runRule, { isLoading: isRunning }] = useRunRetargetRuleMutation();

  const rules: RetargetRule[] = data?.data?.rules || [];
  const isRetargetChild = data?.data?.is_retarget;

  if (isLoading || (!rules.length && !isRetargetChild)) return null;

  const handleRunNow = async (ruleId?: string) => {
    if (!ruleId) return;
    try {
      const res = await runRule({ id: campaignId, ruleId }).unwrap();
      toast.success(res.message || t("campaign_retarget_started"));
    } catch (error) {
      const err = error as { data?: { error?: string; reason?: string } };
      toast.error(err?.data?.reason || err?.data?.error || t("campaign_retarget_run_failed"));
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-black text-slate-500 dark:text-slate-400">
        {t("campaign_retarget_title")}
      </h3>

      {isRetargetChild && (
        <div className="rounded-xl border border-[var(--primary-opacity-30)] bg-primary/5 p-4 text-sm font-medium text-slate-600 dark:text-slate-300">
          {t("campaign_retarget_is_follow_up", {
            condition: data?.data?.retarget_condition,
          })}{" "}
          {data?.data?.retarget_parent_id && (
            <Link
              href={`/broadcast_campaigns/${data.data.retarget_parent_id}`}
              className="text-primary font-bold underline underline-offset-2"
            >
              {t("campaign_retarget_view_parent")}
            </Link>
          )}
        </div>
      )}

      {rules.length > 0 && (
        <div className="bg-white dark:bg-(--card-color) rounded-xl border border-slate-200/60 dark:border-(--card-border-color) shadow-sm divide-y divide-slate-100 dark:divide-(--card-border-color)">
          {rules.map((rule) => (
            <div
              key={rule._id || rule.condition}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 justify-between"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <Repeat2 size={16} className="text-primary shrink-0" />
                  <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                    {rule.condition_label ||
                      t(`campaign_retarget_condition_${rule.condition}`)}
                  </span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "uppercase font-black text-[9px] px-2.5 py-0.5 rounded-md border",
                      STATUS_STYLES[rule.status || "pending"],
                    )}
                  >
                    {rule.status}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {t("campaign_retarget_rule_line", {
                    // Rules saved before the 24h minimum still wait 24h (server side).
                    hours:
                      rule.condition === "failed_soft"
                        ? Math.max(rule.delay_hours, RETARGET_FAILED_MIN_DELAY_HOURS)
                        : rule.delay_hours,
                    template: rule.template_name || "-",
                  })}
                </p>
                {rule.status === "pending" && rule.due_at && (
                  <p className="text-xs text-slate-400 font-medium">
                    {t("campaign_retarget_runs_at", {
                      date: formatDate(rule.due_at),
                    })}
                  </p>
                )}
                {rule.status === "fired" && (
                  <p className="text-xs text-emerald-600 font-semibold">
                    {t("campaign_retarget_sent_count", {
                      count: rule.matched_count || 0,
                    })}
                  </p>
                )}
                {(rule.status === "skipped" || rule.status === "failed") &&
                  rule.skip_reason && (
                    <p className="text-xs text-amber-600 font-semibold">
                      {rule.skip_reason}
                    </p>
                  )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {rule.child_campaign?._id && (
                  <Link href={`/broadcast_campaigns/${rule.child_campaign._id}`}>
                    <Button
                      variant="outline"
                      className="h-10 rounded-lg font-bold text-xs"
                    >
                      {t("campaign_retarget_view_follow_up")}
                    </Button>
                  </Link>
                )}
                {rule.status === "pending" && (
                  <Button
                    onClick={() => handleRunNow(rule._id)}
                    disabled={isRunning}
                    className="h-10 rounded-lg font-bold text-xs gap-2 bg-primary hover:bg-primary/90 dark:text-white"
                  >
                    {isRunning ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Play size={14} />
                    )}
                    {t("campaign_retarget_run_now")}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OverviewRetargets;
