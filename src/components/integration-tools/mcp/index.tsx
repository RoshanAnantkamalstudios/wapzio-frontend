"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import CommonHeader from "@/src/shared/CommonHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/src/elements/ui/tabs";
import { useGetMcpApprovalsQuery } from "@/src/redux/api/mcpApi";
import ConnectTab from "./ConnectTab";
import ApprovalsTab, { PENDING_POLL_MS } from "./ApprovalsTab";
import HistoryTab from "./HistoryTab";

type Tab = "connect" | "approvals" | "history";

// AI Assistant (MCP) — everything about connecting Claude / Cursor / ChatGPT lives here,
// so no existing developer screen changes. Tab state is local, like the rest of the page.
const McpAssistant = ({ initialTab = "connect" }: { initialTab?: Tab }) => {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>(initialTab);
  const { data, refetch } = useGetMcpApprovalsQuery({ status: "pending", limit: 50 }, { pollingInterval: PENDING_POLL_MS });
  const pendingCount = data?.data?.pagination?.total ?? data?.data?.approvals?.length ?? 0;

  return (
    <div className="p-4 md:p-8 pb-20 pt-0! overflow-y-auto h-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 custom-scrollbar">
      <CommonHeader
        title={t("mcp_assistant", "AI Assistant (MCP)")}
        description={t("mcp_assistant_subtitle", "Let Claude, Cursor and other AI assistants work with your Wapzio account — with your approval on every send.")}
        onRefresh={() => {
          refetch();
          toast.success(t("refresh_success", "Refreshed"));
        }}
      />

      <Tabs>
        <TabsList>
          <TabsTrigger active={tab === "connect"} onClick={() => setTab("connect")}>
            {t("mcp_tab_connect", "Connect")}
          </TabsTrigger>
          <TabsTrigger active={tab === "approvals"} onClick={() => setTab("approvals")} className="flex items-center gap-2">
            {t("mcp_tab_approvals", "Approvals")}
            {pendingCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-amber-500 text-white text-[11px] font-bold">{pendingCount}</span>
            )}
          </TabsTrigger>
          <TabsTrigger active={tab === "history"} onClick={() => setTab("history")}>
            {t("mcp_tab_history", "History")}
          </TabsTrigger>
        </TabsList>

        <TabsContent active={tab === "connect"}>
          <ConnectTab />
        </TabsContent>
        <TabsContent active={tab === "approvals"}>
          <ApprovalsTab />
        </TabsContent>
        <TabsContent active={tab === "history"}>
          <HistoryTab />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default McpAssistant;
