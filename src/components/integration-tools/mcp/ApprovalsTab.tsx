"use client";

import { useTranslation } from "react-i18next";
import { ShieldCheck } from "lucide-react";
import { Skeleton } from "@/src/elements/ui/skeleton";
import { useGetMcpApprovalsQuery } from "@/src/redux/api/mcpApi";
import ApprovalCard from "./ApprovalCard";

export const PENDING_POLL_MS = 15000;

const ApprovalsTab = () => {
  const { t } = useTranslation();
  const { data, isLoading } = useGetMcpApprovalsQuery({ status: "pending", limit: 50 }, { pollingInterval: PENDING_POLL_MS });
  const approvals = data?.data?.approvals || [];

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-36 w-full rounded-lg" />
        <Skeleton className="h-36 w-full rounded-lg" />
      </div>
    );
  }

  if (approvals.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-10 text-center">
        <div className="w-12 h-12 mx-auto rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-primary flex items-center justify-center">
          <ShieldCheck size={22} />
        </div>
        <p className="mt-4 font-semibold text-slate-900 dark:text-white">{t("mcp_no_pending_title", "Nothing waiting for approval")}</p>
        <p className="mt-1 text-sm text-slate-500 dark:text-gray-400 max-w-md mx-auto">
          {t("mcp_no_pending_desc", "When an AI assistant asks to send a campaign, the request appears here. Nothing goes out until you approve it.")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600 dark:text-gray-400">
        {t("mcp_pending_intro", "Review the template, audience and timing. Approving lets the AI assistant send once; the approval expires after 15 minutes.")}
      </p>
      {approvals.map((a) => (
        <ApprovalCard key={a.approval_id} approval={a} />
      ))}
    </div>
  );
};

export default ApprovalsTab;
