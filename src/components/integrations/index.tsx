"use client";

import { Skeleton } from "@/src/elements/ui/skeleton";
import { useFeatureAccess } from "@/src/hooks/useFeatureAccess";
import { usePermissions } from "@/src/hooks/usePermissions";
import { useGetExternalWebhooksQuery } from "@/src/redux/api/externalWebhookApi";
import {
  useGetIntegrationsQuery,
  useStartIntegrationConnectMutation,
  type IntegrationProvider,
} from "@/src/redux/api/integrationApi";
import CommonHeader from "@/src/shared/CommonHeader";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/src/elements/ui/button";
import { Globe, Plus, RefreshCw } from "lucide-react";
import ApiConnectionCard from "./ApiConnectionCard";
import ApiConnectionDialog from "./ApiConnectionDialog";
import ConnectApiAppDialog from "./ConnectApiAppDialog";
import ConnectDialog from "./ConnectDialog";
import ConnectWebhookDialog from "./ConnectWebhookDialog";
import IntegrationCard from "./IntegrationCard";
import IntegrationDialog from "./IntegrationDialog";
import WebhookConnectionCard from "./WebhookConnectionCard";
import WebhookConnectionDialog from "./WebhookConnectionDialog";
import { deriveStatus, errorText } from "./helpers";

/**
 * Setup & Integration > Integrations.
 *
 * One page, one path: Connect -> vendor login -> back here connected -> flip
 * the switches you want. Anything technical lives inside the Manage dialog
 * under "Advanced settings", closed by default.
 */
const Integrations = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { hasPermission } = usePermissions();
  const { isModuleAllowed } = useFeatureAccess();
  const canConnect = hasPermission("create.integrations");
  const canCreateKey = hasPermission("create.api_key");
  const canCreateWebhook = hasPermission("create.external_webhooks");
  // Outbound webhooks live in their own module (Event Notifications) and
  // behind their own permission; a tenant without either simply never sees
  // the section. Their rows are the same ones Integration Tools manages.
  const canSeeWebhooks = isModuleAllowed("event_notifications") && hasPermission("view.external_webhooks");

  const { data, isLoading, isFetching, refetch } = useGetIntegrationsQuery();
  const {
    data: webhookData,
    isFetching: isFetchingWebhooks,
    error: webhooksError,
    refetch: refetchWebhooks,
  } = useGetExternalWebhooksQuery({ limit: 100 }, { skip: !canSeeWebhooks });
  const [startConnect, { isLoading: isStarting }] = useStartIntegrationConnectMutation();

  const providers = useMemo(() => data?.data ?? [], [data]);
  const events = data?.events ?? {};
  const apiConnections = useMemo(() => data?.api_connections ?? [], [data]);
  const apiPlatforms = useMemo(() => data?.api_platforms ?? [], [data]);
  const publicApiBaseUrl = data?.public_api?.base_url || "";
  const webhooks = useMemo(() => webhookData?.data ?? [], [webhookData]);
  // A plan without the REST API feature answers 403 here — hide rather than nag.
  const showWebhooks = canSeeWebhooks && !webhooksError;

  const [manageKey, setManageKey] = useState<string | null>(null);
  const [questionKey, setQuestionKey] = useState<string | null>(null);
  const [connectingKey, setConnectingKey] = useState<string | null>(null);
  const [apiManageId, setApiManageId] = useState<string | null>(null);
  const [connectApiOpen, setConnectApiOpen] = useState(false);
  const [webhookManageId, setWebhookManageId] = useState<string | null>(null);
  const [connectWebhookOpen, setConnectWebhookOpen] = useState(false);

  const manageProvider = providers.find((p) => p.key === manageKey) || null;
  const questionProvider = providers.find((p) => p.key === questionKey) || null;
  const apiManageConnection = apiConnections.find((c) => c.id === apiManageId) || null;
  const webhookManageRow = webhooks.find((w) => w.id === webhookManageId) || null;

  const refreshAll = () => {
    refetch();
    if (canSeeWebhooks) refetchWebhooks();
  };

  // Back from the vendor: ?integration=<key>&status=connected|error&reason=…
  const returnedIntegration = searchParams.get("integration");
  const returnedStatus = searchParams.get("status");
  const returnedReason = searchParams.get("reason");
  const returnKey = returnedIntegration && returnedStatus ? `${returnedIntegration}:${returnedStatus}:${returnedReason || ""}` : "";

  // Open the Manage dialog for a freshly connected platform. Decided during
  // render (guarded, once per return trip) rather than in an effect, so the
  // dialog is there on the first paint.
  const [handledReturn, setHandledReturn] = useState("");
  if (returnKey && handledReturn !== returnKey) {
    setHandledReturn(returnKey);
    if (returnedStatus === "connected") setManageKey(returnedIntegration);
  }

  useEffect(() => {
    if (!returnKey) return;

    if (returnedStatus === "connected") {
      toast.success(t("integrations_connected_toast", "Connected. Now choose what Wapzio should do."));
      refetch();
    } else {
      toast.error(returnedReason || t("integrations_connect_failed", "The connection could not be completed. Please try again."));
    }

    // Clear the params so a reload does not repeat the toast.
    router.replace(pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [returnKey]);

  const beginConnect = async (provider: IntegrationProvider, answers: Record<string, string> = {}) => {
    setConnectingKey(provider.key);
    try {
      const result = await startConnect({ provider: provider.key, answers }).unwrap();
      if (result.data?.url) {
        window.location.href = result.data.url;
        return;
      }
      toast.error(t("integrations_connect_failed", "The connection could not be completed. Please try again."));
    } catch (error) {
      toast.error(errorText(error, t("integrations_connect_failed", "The connection could not be completed. Please try again.")));
    } finally {
      setConnectingKey(null);
    }
  };

  const handleConnect = (provider: IntegrationProvider) => {
    if (provider.connect_questions?.length) {
      setQuestionKey(provider.key);
      return;
    }
    beginConnect(provider);
  };

  const connected = providers.filter((p) => p.connection);
  const available = providers.filter((p) => !p.connection && deriveStatus(p) !== "coming_soon");
  const comingSoon = providers.filter((p) => !p.connection && deriveStatus(p) === "coming_soon");

  const renderGrid = (items: IntegrationProvider[]) => (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((provider) => (
        <IntegrationCard
          key={provider.key}
          provider={provider}
          onConnect={handleConnect}
          onManage={(p) => setManageKey(p.key)}
          busy={connectingKey === provider.key || (isStarting && connectingKey === provider.key)}
          canConnect={canConnect}
        />
      ))}
    </div>
  );

  return (
    // The dashboard layout adds no padding of its own — every page carries the
    // same p-4 sm:p-8 wrapper, which CommonHeader's negative margins expect.
    <div className="min-h-full space-y-8 bg-(--page-body-bg) p-4 pt-0! pb-10 animate-in fade-in duration-500 sm:p-8 dark:bg-(--dark-body)">
      {/* rightContent, not onRefresh: onRefresh makes CommonHeader draw its
          full toolbar card, which on this page held nothing but one button. */}
      <CommonHeader
        title={t("integrations", "Integrations")}
        description={t("integrations_page_desc", "Connect the tools you already use. Wapzio keeps them up to date automatically.")}
        rightContent={
          <Button variant="outline" onClick={refreshAll} disabled={isFetching || isFetchingWebhooks} className="h-10 gap-2">
            <RefreshCw size={15} className={isFetching || isFetchingWebhooks ? "animate-spin" : ""} />
            {t("refresh", "Refresh")}
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-(--card-border-color) dark:bg-(--card-color)">
              <div className="flex items-center gap-3">
                <Skeleton className="h-13 w-13 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-10 w-28" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {connected.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">
                {t("integrations_section_connected", "Connected")}
              </h2>
              {renderGrid(connected)}
            </section>
          )}

          {/* Wapzio -> the tenant's own website/server: outbound webhooks. */}
          {showWebhooks && (
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">
                    {t("integrations_section_webhooks", "Your website & servers")}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-gray-400">
                    {t("integrations_section_webhooks_desc", "Wapzio sends WhatsApp events to them as they happen. Green means deliveries are going through.")}
                  </p>
                </div>
                {canCreateWebhook && (
                  <Button onClick={() => setConnectWebhookOpen(true)} className="h-10 gap-2">
                    <Globe size={16} />
                    {t("integrations_connect_website", "Connect a website")}
                  </Button>
                )}
              </div>
              {webhooks.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {webhooks.map((webhook) => (
                    <WebhookConnectionCard key={webhook.id} webhook={webhook} onManage={(w) => setWebhookManageId(w.id)} />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-(--card-border-color) dark:bg-(--card-color)">
                  <p className="text-sm text-slate-500 dark:text-gray-400">
                    {t("integrations_webhooks_empty", "No website or server is receiving events yet.")}
                  </p>
                </div>
              )}
            </section>
          )}

          {/* The other direction: platforms that call Wapzio with an API key. */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">
                  {t("integrations_section_api", "Apps using your Wapzio API")}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-gray-400">
                  {t("integrations_section_api_desc", "A CRM or automation tool that sends WhatsApp through Wapzio. Green means it is calling.")}
                </p>
              </div>
              {canCreateKey && (
                <Button onClick={() => setConnectApiOpen(true)} className="h-10 gap-2">
                  <Plus size={16} />
                  {t("integrations_connect_app", "Connect an app")}
                </Button>
              )}
            </div>
            {apiConnections.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {apiConnections.map((connection) => (
                  <ApiConnectionCard key={connection.id} connection={connection} onManage={(c) => setApiManageId(c.id)} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-(--card-border-color) dark:bg-(--card-color)">
                <p className="text-sm text-slate-500 dark:text-gray-400">
                  {t("integrations_api_empty", "No app is connected to your API yet.")}
                </p>
              </div>
            )}
          </section>

          {available.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">
                {connected.length > 0
                  ? t("integrations_section_more", "More integrations")
                  : t("integrations_section_available", "Available integrations")}
              </h2>
              {renderGrid(available)}
            </section>
          )}

          {comingSoon.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">
                {t("integrations_section_coming", "Coming soon")}
              </h2>
              {renderGrid(comingSoon)}
            </section>
          )}

          {providers.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-(--card-border-color) dark:bg-(--card-color)">
              <p className="text-sm text-slate-500 dark:text-gray-400">{t("integrations_empty", "No integrations are available yet.")}</p>
            </div>
          )}
        </div>
      )}

      <ConnectDialog
        provider={questionProvider}
        open={!!questionProvider}
        isSubmitting={!!connectingKey}
        onClose={() => setQuestionKey(null)}
        onSubmit={(answers) => {
          if (!questionProvider) return;
          setQuestionKey(null);
          beginConnect(questionProvider, answers);
        }}
      />

      <IntegrationDialog
        provider={manageProvider}
        events={events}
        open={!!manageProvider}
        onClose={() => setManageKey(null)}
        onReconnect={(provider) => {
          setManageKey(null);
          handleConnect(provider);
        }}
      />

      <ConnectApiAppDialog
        open={connectApiOpen}
        platforms={apiPlatforms}
        publicApiBaseUrl={publicApiBaseUrl}
        onClose={() => setConnectApiOpen(false)}
      />

      <ApiConnectionDialog
        connection={apiManageConnection}
        platforms={apiPlatforms}
        publicApiBaseUrl={publicApiBaseUrl}
        open={!!apiManageConnection}
        onClose={() => setApiManageId(null)}
      />

      <ConnectWebhookDialog
        open={connectWebhookOpen}
        onClose={() => setConnectWebhookOpen(false)}
        onConnected={(webhook) => setWebhookManageId(webhook.id)}
      />

      <WebhookConnectionDialog webhook={webhookManageRow} open={!!webhookManageRow} onClose={() => setWebhookManageId(null)} />
    </div>
  );
};

export default Integrations;
