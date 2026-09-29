"use client";

import { Button } from "@/src/elements/ui/button";
import type { ExternalWebhook } from "@/src/redux/api/externalWebhookApi";
import { AlertTriangle, Settings2 } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import ProviderLogo from "./ProviderLogo";
import { deriveWebhookStatus, relativeTime, webhookHost, WEBHOOK_STATUS_COPY } from "./helpers";

interface WebhookConnectionCardProps {
  webhook: ExternalWebhook;
  onManage: (webhook: ExternalWebhook) => void;
}

/** The tenant's own website or server, receiving events FROM Wapzio. */
const WebhookConnectionCard: React.FC<WebhookConnectionCardProps> = ({ webhook, onManage }) => {
  const { t } = useTranslation();
  const status = deriveWebhookStatus(webhook);
  const badge = WEBHOOK_STATUS_COPY[status];
  const host = webhookHost(webhook.url);
  const stats = webhook.stats || {};
  const eventCount = webhook.events?.length || 0;

  const line = (() => {
    switch (status) {
      case "connected":
        return t("webhook_conn_line_connected", "Last event delivered {{when}} · {{count}} sent so far", {
          when: relativeTime(stats.last_delivery_at),
          count: stats.total_deliveries || 0,
        });
      case "failing":
        return t("webhook_conn_line_failing", "Last delivery failed {{when}}", { when: relativeTime(stats.last_delivery_at) });
      case "paused":
        return t("webhook_conn_line_paused", "Paused — nothing is being sent to {{host}}", { host });
      default:
        return t("webhook_conn_line_waiting", "Nothing to send yet. The first event goes out when it happens, or use Send a test.");
    }
  })();

  return (
    <div className="flex h-full flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md dark:border-(--card-border-color) dark:bg-(--card-color)">
      <div className="flex items-start gap-3">
        <ProviderLogo providerKey="webhook" name={webhook.name} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">{webhook.name}</h3>
            <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}>{badge.label}</span>
          </div>
          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-gray-400">
            {host} · {t("webhook_conn_events_count", "{{count}} events", { count: eventCount })}
          </p>
        </div>
      </div>

      <p className="flex-1 text-sm text-slate-600 dark:text-gray-400">{line}</p>

      {status === "failing" && stats.last_error && (
        <p className="flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-300">
          <AlertTriangle size={13} className="mt-0.5 shrink-0" />
          <span className="break-words">{stats.last_error}</span>
        </p>
      )}

      <div>
        <Button variant="outline" onClick={() => onManage(webhook)} className="h-10 min-w-28 gap-2">
          <Settings2 size={16} />
          {t("integrations_manage", "Manage")}
        </Button>
      </div>
    </div>
  );
};

export default WebhookConnectionCard;
