"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { History } from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { Skeleton } from "@/src/elements/ui/skeleton";
import { useGetMcpApprovalsQuery } from "@/src/redux/api/mcpApi";
import ApprovalCard from "./ApprovalCard";

const LIMIT = 20;

const HistoryTab = () => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching } = useGetMcpApprovalsQuery({ page, limit: LIMIT });
  const rows = (data?.data?.approvals || []).filter((a) => a.status !== "pending");
  const pagination = data?.data?.pagination;

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-28 w-full rounded-lg" />
        <Skeleton className="h-28 w-full rounded-lg" />
      </div>
    );
  }

  if (rows.length === 0 && page === 1) {
    return (
      <div className="rounded-lg border border-dashed border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-10 text-center">
        <div className="w-12 h-12 mx-auto rounded-lg bg-slate-100 dark:bg-(--dark-body) text-slate-400 flex items-center justify-center">
          <History size={22} />
        </div>
        <p className="mt-4 font-semibold text-slate-900 dark:text-white">{t("mcp_no_history", "No history yet")}</p>
        <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">{t("mcp_no_history_desc", "Approved, rejected and expired requests will be listed here.")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {rows.map((a) => (
        <ApprovalCard key={a.approval_id} approval={a} />
      ))}
      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <Button variant="outline" size="sm" disabled={page <= 1 || isFetching} onClick={() => setPage((p) => p - 1)} className="rounded-lg">
            {t("previous", "Previous")}
          </Button>
          <span className="text-xs text-slate-500 dark:text-gray-500">
            {t("mcp_page_of", "Page {{page}} of {{pages}}", { page, pages: pagination.pages })}
          </span>
          <Button variant="outline" size="sm" disabled={page >= pagination.pages || isFetching} onClick={() => setPage((p) => p + 1)} className="rounded-lg">
            {t("next", "Next")}
          </Button>
        </div>
      )}
    </div>
  );
};

export default HistoryTab;
