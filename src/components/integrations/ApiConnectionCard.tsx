"use client";

import { Button } from "@/src/elements/ui/button";
import type { ApiConnection } from "@/src/redux/api/integrationApi";
import { AlertTriangle, Settings2 } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import ProviderLogo from "./ProviderLogo";
import { API_STATUS_COPY, relativeTime } from "./helpers";

interface ApiConnectionCardProps {
  connection: ApiConnection;
  onManage: (connection: ApiConnection) => void;
}

/** A platform that calls INTO Wapzio with one of the tenant's API keys. */
const ApiConnectionCard: React.FC<ApiConnectionCardProps> = ({ connection, onManage }) => {
  const { t } = useTranslation();
  const badge = API_STATUS_COPY[connection.status];

  const line = (() => {
    switch (connection.status) {
      case "connected":
        return t("api_conn_line_connected", "Last call {{when}} · {{count}} calls today", {
          when: relativeTime(connection.last_used_at),
          count: connection.calls_24h,
        });
      case "idle":
        return t("api_conn_line_idle", "Last call {{when}} — nothing since", { when: relativeTime(connection.last_used_at) });
      case "paused":
        return t("api_conn_line_paused", "Paused — calls from {{platform}} are being refused", { platform: connection.platform_name });
      default:
        return t("api_conn_line_waiting", "Waiting for {{platform}} to make its first call", { platform: connection.platform_name });
    }
  })();

  return (
    <div className="flex h-full flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md dark:border-(--card-border-color) dark:bg-(--card-color)">
      <div className="flex items-start gap-3">
        <ProviderLogo providerKey={connection.platform} name={connection.platform_name} color={connection.color} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">{connection.name}</h3>
            <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}>{badge.label}</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-gray-400">
            {connection.platform_name} · {t("api_conn_via_key", "API key")} ••••{connection.prefix}
          </p>
        </div>
      </div>

      <p className="flex-1 text-sm text-slate-600 dark:text-gray-400">{line}</p>

      {connection.failures_24h > 0 && (
        <p className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-300">
          <AlertTriangle size={13} />
          {t("api_conn_failures", "{{count}} failed calls today", { count: connection.failures_24h })}
        </p>
      )}

      <div>
        <Button variant="outline" onClick={() => onManage(connection)} className="h-10 min-w-28 gap-2">
          <Settings2 size={16} />
          {t("integrations_manage", "Manage")}
        </Button>
      </div>
    </div>
  );
};

export default ApiConnectionCard;
