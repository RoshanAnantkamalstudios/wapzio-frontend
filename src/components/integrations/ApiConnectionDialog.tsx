"use client";

import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { Switch } from "@/src/elements/ui/switch";
import { usePermissions } from "@/src/hooks/usePermissions";
import {
  useDeleteApiConnectionMutation,
  useGetApiConnectionActivityQuery,
  useUpdateApiConnectionMutation,
  type ApiActivity,
  type ApiConnection,
  type ApiPlatform,
} from "@/src/redux/api/integrationApi";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { formatDateTime } from "@/src/utils";
import { AlertTriangle, CheckCircle2, ChevronDown, Clock, Copy, ExternalLink, Loader2, RefreshCw, XCircle } from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import ProviderLogo from "./ProviderLogo";
import { API_STATUS_COPY, errorText, relativeTime } from "./helpers";

interface ApiConnectionDialogProps {
  connection: ApiConnection | null;
  platforms: ApiPlatform[];
  publicApiBaseUrl: string;
  open: boolean;
  onClose: () => void;
}

const outcomeIcon = (outcome: ApiActivity["outcome"]) => {
  if (outcome === "success") return <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />;
  if (outcome === "rate_limited") return <Clock size={16} className="shrink-0 text-amber-500" />;
  return <XCircle size={16} className="shrink-0 text-red-500" />;
};

const shortEndpoint = (endpoint: string) => endpoint.replace(/^\/api\/wapzio\/?/, "") || endpoint;

/**
 * Everything about one platform that calls Wapzio: whether calls are accepted,
 * what it has been doing, and — folded away — the key details a developer needs.
 */
const ApiConnectionDialog: React.FC<ApiConnectionDialogProps> = ({ connection, platforms, publicApiBaseUrl, open, onClose }) => {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const canManage = hasPermission("create.api_key");
  const canDelete = hasPermission("delete.api_key");

  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftPlatform, setDraftPlatform] = useState("");

  const [update, { isLoading: isUpdating }] = useUpdateApiConnectionMutation();
  const [remove, { isLoading: isDeleting }] = useDeleteApiConnectionMutation();
  const { data: activityData, isFetching: isLoadingActivity, refetch } = useGetApiConnectionActivityQuery(connection?.id || "", {
    skip: !open || !connection,
  });
  const activity = useMemo(() => activityData?.data ?? [], [activityData]);

  // Drafts follow the saved values whenever a different connection arrives.
  const draftsKey = connection ? `${connection.id}:${connection.name}:${connection.platform}` : "";
  const [draftsFor, setDraftsFor] = useState("");
  if (draftsKey !== draftsFor) {
    setDraftsFor(draftsKey);
    setDraftName(connection?.name || "");
    setDraftPlatform(connection?.platform || "custom");
  }
  if (!open && advancedOpen) setAdvancedOpen(false);

  if (!connection) return null;

  const badge = API_STATUS_COPY[connection.status];

  const togglePaused = async (accepting: boolean) => {
    try {
      await update({ id: connection.id, enabled: accepting }).unwrap();
      toast.success(
        accepting
          ? t("api_conn_resumed", "{{name}} can call Wapzio again", { name: connection.name })
          : t("api_conn_paused", "{{name}} is paused — its calls are refused", { name: connection.name }),
      );
    } catch (error) {
      toast.error(errorText(error, t("api_conn_update_failed", "That could not be changed. Please try again.")));
    }
  };

  const saveDetails = async () => {
    try {
      await update({ id: connection.id, name: draftName.trim() || undefined, platform: draftPlatform }).unwrap();
      toast.success(t("integrations_settings_saved", "Settings saved"));
    } catch (error) {
      toast.error(errorText(error, t("integrations_settings_failed", "Those settings could not be saved.")));
    }
  };

  const disconnect = async () => {
    try {
      await remove(connection.id).unwrap();
      toast.success(t("integrations_disconnected", "{{name}} disconnected", { name: connection.name }));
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
              <ProviderLogo providerKey={connection.platform} name={connection.platform_name} color={connection.color} size={36} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="text-lg">{connection.name}</DialogTitle>
                  <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}>{badge.label}</span>
                </div>
                <DialogDescription className="mt-0.5">
                  {connection.platform_name} · {t("api_conn_via_key", "API key")} ••••{connection.prefix}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {/* Accepting calls */}
          <div
            className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${
              connection.paused
                ? "border-slate-200 bg-slate-50 dark:border-(--card-border-color) dark:bg-(--dark-body)"
                : "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/20"
            }`}
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{t("api_conn_accepting", "Accepting calls")}</p>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-gray-400">
                {connection.paused
                  ? t("api_conn_accepting_off", "Calls from {{platform}} are refused until you switch this back on. Nothing is deleted.", { platform: connection.platform_name })
                  : t("api_conn_accepting_on", "Calls from {{platform}} go through. Switch off to pause without deleting anything.", { platform: connection.platform_name })}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 pt-0.5">
              {isUpdating && <Loader2 size={14} className="animate-spin text-slate-400" />}
              <Switch checked={!connection.paused} onCheckedChange={togglePaused} disabled={isUpdating || !canManage} aria-label={t("api_conn_accepting", "Accepting calls")} />
            </div>
          </div>

          {/* Numbers */}
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: t("api_conn_last_call", "Last call"), value: connection.last_used_at ? relativeTime(connection.last_used_at) : t("api_conn_never", "Never") },
              {
                label: t("api_conn_calls_today", "Calls today"),
                value: String(connection.calls_24h),
                note: connection.failures_24h > 0 ? t("api_conn_failed_note", "{{count}} failed", { count: connection.failures_24h }) : "",
              },
              { label: t("api_conn_calls_total", "Total calls"), value: String(connection.calls_total) },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-slate-200 p-3 dark:border-(--card-border-color)">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">{stat.label}</p>
                <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">{stat.value}</p>
                {stat.note && <p className="text-xs text-amber-700 dark:text-amber-300">{stat.note}</p>}
              </div>
            ))}
          </div>

          {/* Recent activity */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">
                {t("integrations_recent_activity", "Recent activity")}
              </h3>
              <Button variant="ghost" size="sm" onClick={() => refetch()} disabled={isLoadingActivity} className="h-8 gap-1.5 text-slate-500">
                <RefreshCw size={13} className={isLoadingActivity ? "animate-spin" : ""} />
                {t("refresh", "Refresh")}
              </Button>
            </div>
            {activity.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-500 dark:border-(--card-border-color) dark:text-gray-400">
                {t("api_conn_no_activity", "No calls yet. The first call from {{platform}} shows up here.", { platform: connection.platform_name })}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-(--card-border-color) dark:border-(--card-border-color)">
                {activity.map((row) => (
                  <li key={row.id} className="flex items-start gap-3 px-4 py-3">
                    <span className="mt-0.5">{outcomeIcon(row.outcome)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-slate-800 dark:text-gray-200">
                        <span className="font-mono text-xs text-slate-500 dark:text-gray-400">{row.method}</span> {shortEndpoint(row.endpoint)}
                        {row.status_code ? <span className="ml-2 text-xs text-slate-400">{row.status_code}</span> : null}
                      </p>
                      {row.error_message && <p className="mt-0.5 text-xs text-red-600 dark:text-red-400">{row.error_message}</p>}
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-gray-400">{relativeTime(row.created_at)}</p>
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
                    <Label htmlFor="api-conn-name" className="text-sm">{t("name", "Name")}</Label>
                    <Input id="api-conn-name" value={draftName} onChange={(e) => setDraftName(e.target.value)} disabled={!canManage} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="api-conn-platform" className="text-sm">{t("api_conn_platform", "Platform")}</Label>
                    <Select value={draftPlatform} onValueChange={setDraftPlatform} disabled={!canManage}>
                      <SelectTrigger id="api-conn-platform" className="h-10 w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {platforms.map((platform) => (
                          <SelectItem key={platform.key} value={platform.key}>
                            {platform.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={saveDetails} disabled={!canManage || isUpdating} className="gap-1.5">
                  {isUpdating && <Loader2 size={14} className="animate-spin" />}
                  {t("save", "Save")}
                </Button>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-800 dark:text-gray-200">{t("integrations_connection_details", "Connection details")}</p>
                  <dl className="grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-[140px_1fr]">
                    <dt className="text-slate-500 dark:text-gray-400">{t("api_conn_key", "API key")}</dt>
                    <dd className="text-slate-800 dark:text-gray-200">
                      ••••{connection.prefix}{" "}
                      <span className="text-slate-500 dark:text-gray-400">
                        — {t("api_conn_key_hidden", "only shown once, when it was created. Lost it? Disconnect and connect again for a new one.")}
                      </span>
                    </dd>
                    <dt className="text-slate-500 dark:text-gray-400">{t("api_conn_base_url", "API address")}</dt>
                    <dd className="flex items-start gap-2">
                      <code className="break-all text-[11px] text-slate-700 dark:text-gray-300">{publicApiBaseUrl}</code>
                      <button type="button" onClick={() => copy(publicApiBaseUrl)} className="shrink-0 text-slate-400 hover:text-primary" title={t("copy", "Copy")}>
                        <Copy size={13} />
                      </button>
                    </dd>
                    <dt className="text-slate-500 dark:text-gray-400">{t("api_conn_created", "Created")}</dt>
                    <dd className="text-slate-800 dark:text-gray-200">{formatDateTime(connection.created_at)}</dd>
                  </dl>
                  <Link href={ROUTES.IntegrationTools} className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline">
                    <ExternalLink size={12} />
                    {t("api_conn_docs", "Full API reference and sample code")}
                  </Link>
                </div>

                {canDelete && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50/60 p-3 dark:border-red-900/60 dark:bg-red-950/20">
                    <div className="flex items-start gap-2">
                      <AlertTriangle size={16} className="mt-0.5 shrink-0 text-red-600" />
                      <div>
                        <p className="text-sm font-semibold text-red-700 dark:text-red-400">
                          {t("integrations_disconnect_title", "Disconnect {{name}}", { name: connection.name })}
                        </p>
                        <p className="text-xs text-red-600/80 dark:text-red-400/80">
                          {t("api_conn_disconnect_hint", "The key stops working immediately. To connect {{platform}} again you will create a new key and paste it there.", { platform: connection.platform_name })}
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
        title={t("integrations_disconnect_title", "Disconnect {{name}}", { name: connection.name })}
        subtitle={t("api_conn_disconnect_confirm", "The key stops working right away and cannot be brought back. {{platform}} will need a new key to connect again.", { platform: connection.platform_name })}
        confirmText={t("integrations_disconnect", "Disconnect")}
        variant="danger"
      />
    </>
  );
};

export default ApiConnectionDialog;
