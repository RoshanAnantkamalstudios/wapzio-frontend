"use client";

import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Switch } from "@/src/elements/ui/switch";
import { usePermissions } from "@/src/hooks/usePermissions";
import {
  useDeleteExternalWebhookMutation,
  useGetExternalWebhookDeliveriesQuery,
  useRegenerateExternalWebhookSecretMutation,
  useTestExternalWebhookMutation,
  useToggleExternalWebhookMutation,
  useUpdateExternalWebhookMutation,
  type ExternalWebhook,
  type ExternalWebhookEvent,
} from "@/src/redux/api/externalWebhookApi";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { formatDateTime } from "@/src/utils";
import { AlertTriangle, CheckCircle2, ChevronDown, Copy, ExternalLink, Eye, EyeOff, Loader2, RefreshCw, Send, XCircle } from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import ProviderLogo from "./ProviderLogo";
import { deriveWebhookStatus, errorText, relativeTime, webhookEventLabel, webhookHost, WEBHOOK_EVENT_COPY, WEBHOOK_STATUS_COPY } from "./helpers";

interface WebhookConnectionDialogProps {
  webhook: ExternalWebhook | null;
  open: boolean;
  onClose: () => void;
}

const MASKED_SECRET = "whsec_••••••••••••••••••••••••";

/**
 * Everything about one website/server that receives events from Wapzio:
 * whether events are being sent, which ones, what happened lately — and,
 * folded away, the URL and signing secret a developer needs.
 */
const WebhookConnectionDialog: React.FC<WebhookConnectionDialogProps> = ({ webhook, open, onClose }) => {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const canUpdate = hasPermission("update.external_webhooks");
  const canDelete = hasPermission("delete.external_webhooks");

  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [secretShown, setSecretShown] = useState(false);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [confirmNewSecret, setConfirmNewSecret] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftUrl, setDraftUrl] = useState("");

  const [toggle, { isLoading: isToggling }] = useToggleExternalWebhookMutation();
  const [update, { isLoading: isUpdating }] = useUpdateExternalWebhookMutation();
  const [sendTest, { isLoading: isTesting }] = useTestExternalWebhookMutation();
  const [regenerate, { isLoading: isRegenerating }] = useRegenerateExternalWebhookSecretMutation();
  const [remove, { isLoading: isDeleting }] = useDeleteExternalWebhookMutation();
  const { data: deliveriesData, isFetching: isLoadingDeliveries, refetch } = useGetExternalWebhookDeliveriesQuery(
    { id: webhook?.id || "", limit: 10 },
    { skip: !open || !webhook },
  );
  const deliveries = useMemo(() => deliveriesData?.data ?? [], [deliveriesData]);

  // Drafts follow the saved values whenever a different webhook arrives.
  const draftsKey = webhook ? `${webhook.id}:${webhook.name}:${webhook.url}` : "";
  const [draftsFor, setDraftsFor] = useState("");
  if (draftsKey !== draftsFor) {
    setDraftsFor(draftsKey);
    setDraftName(webhook?.name || "");
    setDraftUrl(webhook?.url || "");
  }
  if (!open && (advancedOpen || secretShown)) {
    setAdvancedOpen(false);
    setSecretShown(false);
  }

  if (!webhook) return null;

  const status = deriveWebhookStatus(webhook);
  const badge = WEBHOOK_STATUS_COPY[status];
  const host = webhookHost(webhook.url);
  const stats = webhook.stats || {};
  const events = webhook.events || [];

  const toggleSending = async () => {
    try {
      await toggle(webhook.id).unwrap();
      toast.success(
        webhook.is_active
          ? t("webhook_conn_paused", "Paused — {{host}} will not receive events until you switch this back on", { host })
          : t("webhook_conn_resumed", "Events are being sent to {{host}} again", { host }),
      );
    } catch (error) {
      toast.error(errorText(error, t("api_conn_update_failed", "That could not be changed. Please try again.")));
    }
  };

  const setEvent = async (id: ExternalWebhookEvent, on: boolean) => {
    const next = on ? [...new Set([...events, id])] : events.filter((e) => e !== id);
    if (next.length === 0) {
      toast.error(t("webhook_conn_keep_one", "Keep at least one event on. To stop everything, switch off Sending events instead."));
      return;
    }
    try {
      await update({ id: webhook.id, body: { events: next } }).unwrap();
    } catch (error) {
      toast.error(errorText(error, t("integrations_settings_failed", "Those settings could not be saved.")));
    }
  };

  const runTest = async () => {
    try {
      const result = await sendTest({ id: webhook.id, event: events[0] }).unwrap();
      if (result.success) {
        toast.success(t("webhook_conn_test_ok", "Delivered — {{host}} answered {{code}}", { host, code: result.data?.status_code ?? 200 }));
      } else {
        toast.error(result.message || t("webhook_conn_test_failed", "The test could not be delivered."));
      }
      refetch();
    } catch (error) {
      toast.error(errorText(error, t("webhook_conn_test_failed", "The test could not be delivered.")));
    }
  };

  const saveDetails = async () => {
    try {
      await update({ id: webhook.id, body: { name: draftName.trim() || undefined, url: draftUrl.trim() || undefined } }).unwrap();
      toast.success(t("integrations_settings_saved", "Settings saved"));
    } catch (error) {
      toast.error(errorText(error, t("integrations_settings_failed", "Those settings could not be saved.")));
    }
  };

  const newSecret = async () => {
    try {
      await regenerate(webhook.id).unwrap();
      toast.success(t("webhook_conn_secret_new", "New secret created. Update it on your server, or deliveries will be rejected there."));
      setConfirmNewSecret(false);
      setSecretShown(true);
    } catch (error) {
      toast.error(errorText(error, t("api_conn_update_failed", "That could not be changed. Please try again.")));
    }
  };

  const disconnect = async () => {
    try {
      await remove(webhook.id).unwrap();
      toast.success(t("integrations_disconnected", "{{name}} disconnected", { name: webhook.name }));
      setConfirmDisconnect(false);
      onClose();
    } catch (error) {
      toast.error(errorText(error, t("integrations_disconnect_failed", "Could not disconnect. Please try again.")));
    }
  };

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(t("copied", "Copied"));
    } catch {
      toast.error(t("copy_failed", "Could not copy"));
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
        <DialogContent className="sm:max-w-2xl! max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex flex-wrap items-center gap-3 pr-6">
              <ProviderLogo providerKey="webhook" name={webhook.name} size={36} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="text-lg">{webhook.name}</DialogTitle>
                  <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}>{badge.label}</span>
                </div>
                <DialogDescription className="mt-0.5">
                  {t("webhook_conn_subtitle", "Wapzio sends events to {{host}}", { host })}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {/* Sending events */}
          <div
            className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${
              webhook.is_active
                ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/20"
                : "border-slate-200 bg-slate-50 dark:border-(--card-border-color) dark:bg-(--dark-body)"
            }`}
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{t("webhook_conn_sending", "Sending events")}</p>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-gray-400">
                {webhook.is_active
                  ? t("webhook_conn_sending_on", "Each event below is sent to {{host}} as it happens. Switch off to pause without deleting anything.", { host })
                  : t("webhook_conn_sending_off", "Nothing is sent to {{host}} until you switch this back on. Nothing is deleted.", { host })}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 pt-0.5">
              {isToggling && <Loader2 size={14} className="animate-spin text-slate-400" />}
              <Switch checked={webhook.is_active} onCheckedChange={toggleSending} disabled={isToggling || !canUpdate} aria-label={t("webhook_conn_sending", "Sending events")} />
            </div>
          </div>

          {/* Which events */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">
                {t("webhook_conn_which_events", "What to send")}
              </h3>
              <Button variant="outline" size="sm" onClick={runTest} disabled={isTesting || !canUpdate || events.length === 0} className="h-8 gap-1.5">
                {isTesting ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                {t("integrations_send_test", "Send a test")}
              </Button>
            </div>
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-(--card-border-color) dark:border-(--card-border-color)">
              {WEBHOOK_EVENT_COPY.map((event) => {
                const on = events.includes(event.id);
                return (
                  <li key={event.id} className="flex items-start justify-between gap-4 px-4 py-3">
                    <div className="min-w-0">
                      <p className={`text-sm font-medium ${on ? "text-slate-900 dark:text-white" : "text-slate-600 dark:text-gray-300"}`}>{event.label}</p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-gray-400">{event.description}</p>
                    </div>
                    <Switch checked={on} onCheckedChange={(next) => setEvent(event.id, next)} disabled={isUpdating || !canUpdate} aria-label={event.label} />
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Numbers */}
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: t("webhook_conn_last_delivery", "Last delivery"), value: stats.last_delivery_at ? relativeTime(stats.last_delivery_at) : t("api_conn_never", "Never") },
              { label: t("webhook_conn_sent", "Events sent"), value: String(stats.total_deliveries || 0) },
              {
                label: t("webhook_conn_failed", "Failed"),
                value: String(stats.total_failed || 0),
                note: stats.last_error && status === "failing" ? stats.last_error : "",
              },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-slate-200 p-3 dark:border-(--card-border-color)">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">{stat.label}</p>
                <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">{stat.value}</p>
                {stat.note && <p className="break-words text-xs text-amber-700 dark:text-amber-300">{stat.note}</p>}
              </div>
            ))}
          </div>

          {/* Recent activity */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">
                {t("integrations_recent_activity", "Recent activity")}
              </h3>
              <Button variant="ghost" size="sm" onClick={() => refetch()} disabled={isLoadingDeliveries} className="h-8 gap-1.5 text-slate-500">
                <RefreshCw size={13} className={isLoadingDeliveries ? "animate-spin" : ""} />
                {t("refresh", "Refresh")}
              </Button>
            </div>
            {deliveries.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-500 dark:border-(--card-border-color) dark:text-gray-400">
                {t("webhook_conn_no_activity", "Nothing sent yet. Use Send a test to check that {{host}} receives events.", { host })}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-(--card-border-color) dark:border-(--card-border-color)">
                {deliveries.map((row) => (
                  <li key={row.id} className="flex items-start gap-3 px-4 py-3">
                    <span className="mt-0.5">
                      {row.success ? <CheckCircle2 size={16} className="shrink-0 text-emerald-500" /> : <XCircle size={16} className="shrink-0 text-red-500" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-slate-800 dark:text-gray-200">
                        {webhookEventLabel(row.event)}
                        {row.is_test && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase text-slate-500 dark:bg-(--dark-body) dark:text-gray-400">{t("test", "test")}</span>}
                        {row.status_code ? <span className="ml-2 text-xs text-slate-400">{row.status_code}</span> : null}
                      </p>
                      {!row.success && row.error && <p className="mt-0.5 text-xs text-red-600 dark:text-red-400">{row.error}</p>}
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-gray-400">
                        {relativeTime(row.created_at)}
                        {row.attempt > 1 ? ` · ${t("webhook_conn_attempt", "attempt {{n}}", { n: row.attempt })}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Advanced — hidden by default */}
          <section className="border-t border-slate-100 pt-4 dark:border-(--card-border-color)">
            <button
              type="button"
              onClick={() => setAdvancedOpen((prev) => !prev)}
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-white"
            >
              <ChevronDown size={16} className={`transition-transform ${advancedOpen ? "rotate-180" : ""}`} />
              {t("integrations_advanced", "Advanced settings")}
            </button>

            {advancedOpen && (
              <div className="mt-4 space-y-6 rounded-xl border border-dashed border-slate-200 p-4 dark:border-(--card-border-color)">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="webhook-conn-name" className="text-sm">{t("name", "Name")}</Label>
                    <Input id="webhook-conn-name" value={draftName} onChange={(e) => setDraftName(e.target.value)} disabled={!canUpdate} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="webhook-conn-url" className="text-sm">{t("webhook_conn_url", "Address Wapzio sends to")}</Label>
                    <Input id="webhook-conn-url" value={draftUrl} onChange={(e) => setDraftUrl(e.target.value)} disabled={!canUpdate} placeholder="https://example.com/wapzio-events" />
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={saveDetails} disabled={!canUpdate || isUpdating} className="gap-1.5">
                  {isUpdating && <Loader2 size={14} className="animate-spin" />}
                  {t("save", "Save")}
                </Button>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-800 dark:text-gray-200">{t("integrations_connection_details", "Connection details")}</p>
                  <dl className="grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-[140px_1fr]">
                    <dt className="text-slate-500 dark:text-gray-400">{t("webhook_conn_secret", "Signing secret")}</dt>
                    <dd className="flex flex-wrap items-center gap-2">
                      <code className="break-all text-[11px] text-slate-700 dark:text-gray-300">{secretShown ? webhook.secret : MASKED_SECRET}</code>
                      <button type="button" onClick={() => setSecretShown((prev) => !prev)} className="shrink-0 text-slate-400 hover:text-primary" title={secretShown ? t("hide", "Hide") : t("show", "Show")}>
                        {secretShown ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                      <button type="button" onClick={() => copy(webhook.secret)} className="shrink-0 text-slate-400 hover:text-primary" title={t("copy", "Copy")}>
                        <Copy size={13} />
                      </button>
                      {canUpdate && (
                        <button type="button" onClick={() => setConfirmNewSecret(true)} className="shrink-0 text-xs text-primary hover:underline">
                          {t("webhook_conn_new_secret", "New secret")}
                        </button>
                      )}
                    </dd>
                    <dt className="text-slate-500 dark:text-gray-400">{t("webhook_conn_secret_what", "What it is for")}</dt>
                    <dd className="text-slate-600 dark:text-gray-400">
                      {t("webhook_conn_secret_help", "Your server uses it to check that an event really came from Wapzio. Your developer pastes it once.")}
                    </dd>
                    <dt className="text-slate-500 dark:text-gray-400">{t("api_conn_created", "Created")}</dt>
                    <dd className="text-slate-800 dark:text-gray-200">{webhook.created_at ? formatDateTime(webhook.created_at) : "—"}</dd>
                  </dl>
                  <Link href={ROUTES.IntegrationTools} className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline">
                    <ExternalLink size={12} />
                    {t("webhook_conn_docs", "Developer guide, sample payloads and custom headers (Integration Tools → Outbound Webhooks)")}
                  </Link>
                </div>

                {canDelete && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50/60 p-3 dark:border-red-900/60 dark:bg-red-950/20">
                    <div className="flex items-start gap-2">
                      <AlertTriangle size={16} className="mt-0.5 shrink-0 text-red-600" />
                      <div>
                        <p className="text-sm font-semibold text-red-700 dark:text-red-400">
                          {t("integrations_disconnect_title", "Disconnect {{name}}", { name: webhook.name })}
                        </p>
                        <p className="text-xs text-red-600/80 dark:text-red-400/80">
                          {t("webhook_conn_disconnect_hint", "Wapzio stops sending events to {{host}} and forgets this setup. To pause instead, switch off Sending events above.", { host })}
                        </p>
                      </div>
                    </div>
                    <Button variant="destructive" size="sm" onClick={() => setConfirmDisconnect(true)}>
                      {t("integrations_disconnect", "Disconnect")}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </section>
        </DialogContent>
      </Dialog>

      <ConfirmModal
        isOpen={confirmDisconnect}
        onClose={() => setConfirmDisconnect(false)}
        onConfirm={disconnect}
        isLoading={isDeleting}
        title={t("integrations_disconnect_title", "Disconnect {{name}}", { name: webhook.name })}
        subtitle={t("webhook_conn_disconnect_confirm", "Events stop going to {{host}} and this setup is removed. You can connect it again later with a new secret.", { host })}
        confirmText={t("integrations_disconnect", "Disconnect")}
        variant="danger"
      />

      <ConfirmModal
        isOpen={confirmNewSecret}
        onClose={() => setConfirmNewSecret(false)}
        onConfirm={newSecret}
        isLoading={isRegenerating}
        title={t("webhook_conn_new_secret_title", "Create a new signing secret?")}
        subtitle={t("webhook_conn_new_secret_confirm", "The old secret stops working at once. Your developer must paste the new one on your server, or every event will be rejected there.")}
        confirmText={t("webhook_conn_new_secret", "New secret")}
        variant="danger"
      />
    </>
  );
};

export default WebhookConnectionDialog;
