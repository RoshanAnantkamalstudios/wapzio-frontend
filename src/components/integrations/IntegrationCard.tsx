"use client";

import { Button } from "@/src/elements/ui/button";
import type { IntegrationProvider } from "@/src/redux/api/integrationApi";
import { Loader2, Settings2 } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import ProviderLogo from "./ProviderLogo";
import { deriveStatus, enabledCount, STATUS_COPY } from "./helpers";

interface IntegrationCardProps {
  provider: IntegrationProvider;
  onConnect: (provider: IntegrationProvider) => void;
  onManage: (provider: IntegrationProvider) => void;
  busy?: boolean;
  canConnect: boolean;
}

const IntegrationCard: React.FC<IntegrationCardProps> = ({ provider, onConnect, onManage, busy, canConnect }) => {
  const { t } = useTranslation();
  const status = deriveStatus(provider);
  const badge = STATUS_COPY[status];
  const connection = provider.connection;
  const on = enabledCount(provider);
  const total = provider.recipes.length;

  return (
    <div className="flex h-full flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md dark:border-(--card-border-color) dark:bg-(--card-color)">
      <div className="flex items-start gap-3">
        <ProviderLogo providerKey={provider.key} name={provider.name} color={provider.brand_color} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">{provider.name}</h3>
            <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}>{badge.label}</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-gray-400">{provider.category}</p>
        </div>
      </div>

      <p className="flex-1 text-sm text-slate-600 dark:text-gray-400">{provider.tagline}</p>

      {connection && status !== "not_connected" && (
        <p className="text-xs text-slate-500 dark:text-gray-400">
          {connection.account?.label ? (
            <>
              {t("integrations_connected_as", "Connected as")} <span className="font-medium text-slate-700 dark:text-gray-200">{connection.account.label}</span>
              {" · "}
            </>
          ) : null}
          {t("integrations_recipes_on", "{{on}} of {{total}} turned on", { on, total })}
        </p>
      )}

      {/* Disconnected, but the choices are still on file — say so, or connecting
          again looks like starting from scratch. */}
      {connection && status === "not_connected" && (
        <p className="text-xs text-slate-500 dark:text-gray-400">
          {t("integrations_setup_remembered", "Your previous setup is remembered. Connect again to switch it back on.")}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {status === "coming_soon" && (
          <Button variant="outline" disabled className="h-10" title={provider.setup_hint || undefined}>
            {t("integrations_coming_soon", "Coming soon")}
          </Button>
        )}

        {status === "not_connected" && (
          <Button onClick={() => onConnect(provider)} disabled={busy || !canConnect} className="h-10 min-w-28">
            {busy ? <Loader2 size={16} className="animate-spin" /> : null}
            {t("integrations_connect", "Connect")}
          </Button>
        )}

        {(status === "connected" || status === "attention") && (
          <Button variant="outline" onClick={() => onManage(provider)} className="h-10 min-w-28 gap-2">
            <Settings2 size={16} />
            {t("integrations_manage", "Manage")}
          </Button>
        )}

        {status === "expired" && (
          <>
            <Button onClick={() => onConnect(provider)} disabled={busy || !canConnect} className="h-10 min-w-28">
              {busy ? <Loader2 size={16} className="animate-spin" /> : null}
              {t("integrations_reconnect", "Reconnect")}
            </Button>
            <Button variant="ghost" onClick={() => onManage(provider)} className="h-10">
              {t("integrations_details", "Details")}
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default IntegrationCard;
