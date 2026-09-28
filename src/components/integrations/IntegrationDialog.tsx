"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { Switch } from "@/src/elements/ui/switch";
import { usePermissions } from "@/src/hooks/usePermissions";
import {
  useDisconnectIntegrationMutation,
  useGetIntegrationRunsQuery,
  useSendIntegrationRecipeTestMutation,
  useTestIntegrationConnectionMutation,
  useUpdateIntegrationRecipeMutation,
  type IntegrationAdvancedField,
  type IntegrationProvider,
  type IntegrationRun,
} from "@/src/redux/api/integrationApi";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { formatDateTime } from "@/src/utils";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Loader2,
  MinusCircle,
  RefreshCw,
  Send,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import ProviderLogo from "./ProviderLogo";
import { deriveStatus, errorText, recipeStatusLine, relativeTime, STATUS_COPY } from "./helpers";

interface IntegrationDialogProps {
  provider: IntegrationProvider | null;
  events: Record<string, { label: string; description: string }>;
  open: boolean;
  onClose: () => void;
  onReconnect: (provider: IntegrationProvider) => void;
}

type Drafts = Record<string, Record<string, unknown>>;

const RUN_ICON: Record<IntegrationRun["status"], React.ReactNode> = {
  success: <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />,
  failed: <XCircle size={16} className="shrink-0 text-red-500" />,
  retrying: <Clock size={16} className="shrink-0 text-amber-500" />,
  skipped: <MinusCircle size={16} className="shrink-0 text-slate-400" />,
};

const draftsFrom = (provider: IntegrationProvider | null): Drafts => {
  const drafts: Drafts = {};
  if (!provider?.connection) return drafts;
  for (const def of provider.recipes) {
    const state = provider.connection.recipes.find((r) => r.key === def.key);
    drafts[def.key] = { ...(def.defaults || {}), ...(state?.settings || {}) };
  }
  return drafts;
};

/**
 * Everything about one connected platform, in one place: the switches, what
 * happened recently, and — folded away — the settings a developer would want.
 */
const IntegrationDialog: React.FC<IntegrationDialogProps> = ({ provider, events, open, onClose, onReconnect }) => {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const canUpdate = hasPermission("update.integrations");
  const canDelete = hasPermission("delete.integrations");

  const connection = provider?.connection || null;
  const status = provider ? deriveStatus(provider) : "not_connected";
  const isConnected = status === "connected" || status === "attention";

  const [drafts, setDrafts] = useState<Drafts>({});
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [pendingRecipe, setPendingRecipe] = useState<string | null>(null);
  const [testingRecipe, setTestingRecipe] = useState<string | null>(null);
  const [savingRecipe, setSavingRecipe] = useState<string | null>(null);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);

  const [updateRecipe] = useUpdateIntegrationRecipeMutation();
  const [sendTest] = useSendIntegrationRecipeTestMutation();
  const [checkConnection, { isLoading: isChecking }] = useTestIntegrationConnectionMutation();
  const [disconnect, { isLoading: isDisconnecting }] = useDisconnectIntegrationMutation();

  const { data: runsData, isFetching: isLoadingRuns, refetch: refetchRuns } = useGetIntegrationRunsQuery(
    { id: connection?.id || "", limit: 8 },
    { skip: !open || !connection },
  );
  const runs = useMemo(() => runsData?.data ?? [], [runsData]);

  // Drafts follow the saved settings: reset when a different connection (or a
  // newer copy of this one) arrives. Done during render, not in an effect, so
  // there is no extra paint with stale values.
  const draftsKey = connection ? `${connection.id}:${connection.updated_at || ""}` : "";
  const [draftsFor, setDraftsFor] = useState(draftsKey);
  if (draftsKey !== draftsFor) {
    setDraftsFor(draftsKey);
    setDrafts(draftsFrom(provider));
  }

  // Advanced always starts closed the next time the dialog opens.
  if (!open && advancedOpen) setAdvancedOpen(false);

  const lastTechnical = useMemo(() => runs.find((run) => run.status === "failed" && run.technical) || null, [runs]);

  if (!provider) return null;

  const triggerLabel = (triggers: string[]) => events?.[triggers[0]]?.label || triggers[0] || "event";

  const toggle = async (recipeKey: string, title: string, enabled: boolean) => {
    if (!connection) return;
    setPendingRecipe(recipeKey);
    try {
      await updateRecipe({ id: connection.id, recipe: recipeKey, enabled }).unwrap();
      toast.success(
        enabled
          ? t("integrations_recipe_on", "\"{{title}}\" is on", { title })
          : t("integrations_recipe_off", "\"{{title}}\" is off", { title }),
      );
    } catch (error) {
      toast.error(errorText(error, t("integrations_recipe_failed", "That could not be changed. Please try again.")));
    } finally {
      setPendingRecipe(null);
    }
  };

  const saveSettings = async (recipeKey: string) => {
    if (!connection) return;
    setSavingRecipe(recipeKey);
    try {
      await updateRecipe({ id: connection.id, recipe: recipeKey, settings: drafts[recipeKey] || {} }).unwrap();
      toast.success(t("integrations_settings_saved", "Settings saved"));
    } catch (error) {
      toast.error(errorText(error, t("integrations_settings_failed", "Those settings could not be saved.")));
    } finally {
      setSavingRecipe(null);
    }
  };

  const runTest = async (recipeKey: string) => {
    if (!connection) return;
    setTestingRecipe(recipeKey);
    try {
      const result = await sendTest({ id: connection.id, recipe: recipeKey }).unwrap();
      const url = result.data?.external_url;
      toast.success(result.data?.summary || t("integrations_test_sent", "Test sent"), {
        action: url ? { label: t("open", "Open"), onClick: () => window.open(url, "_blank", "noopener") } : undefined,
      });
      refetchRuns();
    } catch (error) {
      toast.error(errorText(error, t("integrations_test_failed", "The test could not be sent.")));
      refetchRuns();
    } finally {
      setTestingRecipe(null);
    }
  };

  const runCheck = async () => {
    if (!connection) return;
    try {
      const result = await checkConnection(connection.id).unwrap();
      toast.success(result.data?.message || t("integrations_check_ok", "Connection is working"));
    } catch (error) {
      toast.error(errorText(error, t("integrations_check_failed", "The connection is not working right now.")));
    }
  };

  const doDisconnect = async () => {
    if (!connection) return;
    try {
      await disconnect(connection.id).unwrap();
      toast.success(t("integrations_disconnected", "{{name}} disconnected", { name: provider.name }));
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

  const setDraft = (recipeKey: string, field: string, value: unknown) =>
    setDrafts((prev) => ({ ...prev, [recipeKey]: { ...(prev[recipeKey] || {}), [field]: value } }));

  const renderField = (recipeKey: string, field: IntegrationAdvancedField) => {
    const value = drafts[recipeKey]?.[field.key];
    const id = `${recipeKey}-${field.key}`;

    if (field.type === "boolean") {
      return (
        <div key={field.key} className="flex items-center justify-between gap-4 py-1">
          <Label htmlFor={id} className="text-sm font-normal text-slate-700 dark:text-gray-300">
            {field.label}
          </Label>
          <Switch id={id} checked={value === true} onCheckedChange={(next) => setDraft(recipeKey, field.key, next)} disabled={!canUpdate} />
        </div>
      );
    }

    if (field.type === "select") {
      return (
        <div key={field.key} className="space-y-1.5">
          <Label htmlFor={id} className="text-sm">{field.label}</Label>
          <Select value={String(value ?? field.default ?? "")} onValueChange={(next) => setDraft(recipeKey, field.key, next)} disabled={!canUpdate}>
            <SelectTrigger id={id} className="h-10 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(field.options || []).map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {field.help && <p className="text-xs text-slate-500 dark:text-gray-400">{field.help}</p>}
        </div>
      );
    }

    return (
      <div key={field.key} className="space-y-1.5">
        <Label htmlFor={id} className="text-sm">{field.label}</Label>
        <Input
          id={id}
          type={field.type === "number" ? "number" : "text"}
          value={value === undefined || value === null ? "" : String(value)}
          placeholder={field.placeholder}
          onChange={(e) => setDraft(recipeKey, field.key, e.target.value)}
          disabled={!canUpdate}
        />
        {field.help && <p className="text-xs text-slate-500 dark:text-gray-400">{field.help}</p>}
      </div>
    );
  };

  const badge = STATUS_COPY[status];

  return (
    <>
      <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
        <DialogContent className="sm:max-w-2xl! max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex flex-wrap items-center gap-3 pr-6">
              <ProviderLogo providerKey={provider.key} name={provider.name} color={provider.brand_color} size={36} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="text-lg">{provider.name}</DialogTitle>
                  <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}>{badge.label}</span>
                </div>
                <DialogDescription className="mt-0.5">
                  {connection?.account?.label
                    ? `${t("integrations_connected_as", "Connected as")} ${connection.account.label}${connection.account.region_label ? ` · ${connection.account.region_label}` : ""}`
                    : provider.description}
                </DialogDescription>
              </div>
              {connection && (
                <Button variant="ghost" size="sm" onClick={runCheck} disabled={isChecking} className="gap-1.5 text-slate-600 dark:text-gray-300">
                  {isChecking ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
                  {t("integrations_check_connection", "Check connection")}
                </Button>
              )}
            </div>
          </DialogHeader>

          {status === "expired" && (
            <div className="flex flex-wrap items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
              <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                  {t("integrations_lost_access", "Wapzio lost access to {{name}}", { name: provider.name })}
                </p>
                <p className="mt-0.5 text-sm text-amber-700 dark:text-amber-300">
                  {connection?.health?.last_error || t("integrations_reconnect_hint", "Reconnect to continue. Your settings are kept.")}
                </p>
              </div>
              <Button onClick={() => onReconnect(provider)} className="h-9">
                {t("integrations_reconnect", "Reconnect")}
              </Button>
            </div>
          )}

          {status === "attention" && connection?.health?.last_error && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
              <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />
              <p className="text-sm text-amber-800 dark:text-amber-200">{connection.health.last_error}</p>
            </div>
          )}

          {/* Recipes */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">
              {t("integrations_what_to_do", "What should Wapzio do?")}
            </h3>
            {provider.recipes.map((def) => {
              const state = connection?.recipes.find((r) => r.key === def.key);
              const settings = (state?.settings || {}) as Record<string, unknown>;
              const openUrl = typeof settings.spreadsheet_url === "string" ? settings.spreadsheet_url : "";
              const busy = pendingRecipe === def.key;
              return (
                <div
                  key={def.key}
                  className={`flex items-start gap-4 rounded-xl border p-4 transition-colors ${
                    state?.enabled
                      ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/20"
                      : "border-slate-200 bg-white dark:border-(--card-border-color) dark:bg-(--card-color)"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{def.title}</p>
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-gray-400">{def.description}</p>
                    {state?.enabled && (
                      <p className="mt-2 text-xs text-slate-500 dark:text-gray-400">{recipeStatusLine(state, triggerLabel(def.triggers))}</p>
                    )}
                    {state?.stats?.last_error && (
                      <p className="mt-1 flex items-start gap-1 text-xs text-red-600 dark:text-red-400">
                        <AlertCircle size={13} className="mt-0.5 shrink-0" />
                        <span>{state.stats.last_error}</span>
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => runTest(def.key)}
                        disabled={!isConnected || !canUpdate || testingRecipe === def.key}
                        className="gap-1.5"
                      >
                        {testingRecipe === def.key ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                        {t("integrations_send_test", "Send a test")}
                      </Button>
                      {openUrl && (
                        <Button asChild size="sm" variant="ghost" className="gap-1.5">
                          <a href={openUrl} target="_blank" rel="noreferrer">
                            <ExternalLink size={14} />
                            {t("integrations_open_sheet", "Open sheet")}
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 pt-0.5">
                    {busy && <Loader2 size={14} className="animate-spin text-slate-400" />}
                    <Switch
                      checked={!!state?.enabled}
                      onCheckedChange={(next) => toggle(def.key, def.title, next)}
                      disabled={busy || !isConnected || !canUpdate}
                      aria-label={def.title}
                    />
                  </div>
                </div>
              );
            })}
          </section>

          {/* Recent activity */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">
                {t("integrations_recent_activity", "Recent activity")}
              </h3>
              <Button variant="ghost" size="sm" onClick={() => refetchRuns()} disabled={isLoadingRuns} className="h-8 gap-1.5 text-slate-500">
                <RefreshCw size={13} className={isLoadingRuns ? "animate-spin" : ""} />
                {t("refresh", "Refresh")}
              </Button>
            </div>
            {runs.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-500 dark:border-(--card-border-color) dark:text-gray-400">
                {t("integrations_no_activity", "Nothing yet. Activity shows here as leads and messages arrive.")}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-(--card-border-color) dark:border-(--card-border-color)">
                {runs.map((run) => (
                  <li key={run.id} className="flex items-start gap-3 px-4 py-3">
                    <span className="mt-0.5">{RUN_ICON[run.status]}</span>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm ${run.status === "failed" ? "text-red-700 dark:text-red-400" : "text-slate-800 dark:text-gray-200"}`}>
                        {run.summary || run.error_message || run.event_label}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-gray-400">
                        {run.event_label}
                        {run.subject?.name ? ` · ${run.subject.name}` : ""}
                        {run.subject?.phone ? ` · ${run.subject.phone}` : ""}
                        {run.is_test ? ` · ${t("integrations_test_label", "test")}` : ""}
                        {" · "}
                        {relativeTime(run.created_at)}
                      </p>
                    </div>
                    {run.external_url && (
                      <a href={run.external_url} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-primary" title={t("open", "Open")}>
                        <ExternalLink size={15} />
                      </a>
                    )}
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
                {provider.recipes
                  .filter((def) => def.advanced?.length)
                  .map((def) => (
                    <div key={def.key} className="space-y-3">
                      <p className="text-sm font-semibold text-slate-800 dark:text-gray-200">{def.title}</p>
                      {def.advanced.map((field) => renderField(def.key, field))}
                      <Button size="sm" variant="outline" onClick={() => saveSettings(def.key)} disabled={!canUpdate || savingRecipe === def.key} className="gap-1.5">
                        {savingRecipe === def.key && <Loader2 size={14} className="animate-spin" />}
                        {t("save", "Save")}
                      </Button>
                    </div>
                  ))}

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-800 dark:text-gray-200">{t("integrations_connection_details", "Connection details")}</p>
                  <dl className="grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-[140px_1fr]">
                    {connection?.account?.email && (
                      <>
                        <dt className="text-slate-500 dark:text-gray-400">{t("email", "Email")}</dt>
                        <dd className="break-all text-slate-800 dark:text-gray-200">{connection.account.email}</dd>
                      </>
                    )}
                    {connection?.connected_at && (
                      <>
                        <dt className="text-slate-500 dark:text-gray-400">{t("integrations_connected_on", "Connected on")}</dt>
                        <dd className="text-slate-800 dark:text-gray-200">{formatDateTime(connection.connected_at)}</dd>
                      </>
                    )}
                    <dt className="text-slate-500 dark:text-gray-400">{t("integrations_redirect_url", "Redirect URL")}</dt>
                    <dd className="flex items-start gap-2">
                      <code className="break-all text-[11px] text-slate-700 dark:text-gray-300">{provider.redirect_uri}</code>
                      <button type="button" onClick={() => copy(provider.redirect_uri)} className="shrink-0 text-slate-400 hover:text-primary" title={t("copy", "Copy")}>
                        <Copy size={13} />
                      </button>
                    </dd>
                  </dl>
                  {lastTechnical && (
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 dark:text-gray-400">
                        {t("integrations_last_technical_error", "Last technical error")} · {relativeTime(lastTechnical.created_at)}
                      </p>
                      <pre className="max-h-44 overflow-auto rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-700 dark:bg-(--dark-body) dark:text-gray-300">
                        {JSON.stringify(lastTechnical.technical, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>

                {connection && canDelete && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50/60 p-3 dark:border-red-900/60 dark:bg-red-950/20">
                    <div>
                      <p className="text-sm font-semibold text-red-700 dark:text-red-400">
                        {t("integrations_disconnect_title", "Disconnect {{name}}", { name: provider.name })}
                      </p>
                      <p className="text-xs text-red-600/80 dark:text-red-400/80">
                        {t("integrations_disconnect_hint", "Wapzio stops sending anything to {{name}}. Nothing already in {{name}} is deleted.", { name: provider.name })}
                      </p>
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
        onConfirm={doDisconnect}
        isLoading={isDisconnecting}
        title={t("integrations_disconnect_title", "Disconnect {{name}}", { name: provider.name })}
        subtitle={t("integrations_disconnect_confirm", "Every switch above turns off and Wapzio forgets the login. You can connect again any time.")}
        confirmText={t("integrations_disconnect", "Disconnect")}
        variant="danger"
      />
    </>
  );
};

export default IntegrationDialog;
