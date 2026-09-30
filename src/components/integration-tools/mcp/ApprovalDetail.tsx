"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Button } from "@/src/elements/ui/button";
import { Skeleton } from "@/src/elements/ui/skeleton";
import CommonHeader from "@/src/shared/CommonHeader";
import { ROUTES } from "@/src/constants";
import { useGetMcpApprovalQuery } from "@/src/redux/api/mcpApi";
import ApprovalCard from "./ApprovalCard";

// Landing page for the approve link an AI assistant hands the user
// (/integration_tools/approvals/<id>). One request, one decision.
const ApprovalDetail = ({ id }: { id: string }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { data, isLoading, isError } = useGetMcpApprovalQuery(id, { pollingInterval: 15000 });
  const approval = data?.data;

  return (
    <div className="p-4 md:p-8 pb-20 pt-0! overflow-y-auto h-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 custom-scrollbar">
      <CommonHeader
        backBtn
        onBack={() => router.push(ROUTES.IntegrationTools)}
        title={t("mcp_approval_title", "Approval request")}
        description={t("mcp_approval_subtitle", "An AI assistant is asking for permission to send a campaign from your account.")}
      />

      <div className="max-w-3xl">
        {isLoading ? (
          <Skeleton className="h-44 w-full rounded-lg" />
        ) : isError || !approval ? (
          <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-8 text-center">
            <p className="font-semibold text-slate-900 dark:text-white">{t("mcp_approval_not_found", "This approval request was not found")}</p>
            <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">{t("mcp_approval_not_found_desc", "It may belong to another account, or the link is incomplete.")}</p>
            <Button onClick={() => router.push(ROUTES.IntegrationTools)} className="mt-5 h-10 px-5 rounded-lg text-white">
              {t("mcp_go_to_assistant", "Open AI Assistant")}
            </Button>
          </div>
        ) : (
          <ApprovalCard approval={approval} />
        )}
      </div>
    </div>
  );
};

export default ApprovalDetail;
