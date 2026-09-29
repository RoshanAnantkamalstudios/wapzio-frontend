"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Switch } from "@/src/elements/ui/switch";
import { useCreateExternalWebhookMutation, type ExternalWebhook, type ExternalWebhookEvent } from "@/src/redux/api/externalWebhookApi";
import { Check, Copy, Globe, Loader2 } from "lucide-react";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import ProviderLogo from "./ProviderLogo";
import { errorText, webhookHost, WEBHOOK_EVENT_COPY } from "./helpers";

interface ConnectWebhookDialogProps {
  open: boolean;
  onClose: () => void;
  /** Called with the new row so the page can open Manage straight away. */
  onConnected?: (webhook: ExternalWebhook) => void;
}

const DEFAULT_EVENTS: ExternalWebhookEvent[] = ["message.received"];

/**
 * Two screens: where to send + what to send, then the signing secret with
 * the three things to do with it. Unlike an API key the secret stays readable
 * under Advanced settings later, so this dialog can be closed freely.
 */
const ConnectWebhookDialog: React.FC<ConnectWebhookDialogProps> = ({ open, onClose, onConnected }) => {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [events, setEvents] = useState<ExternalWebhookEvent[]>(DEFAULT_EVENTS);
  const [created, setCreated] = useState<ExternalWebhook | null>(null);
  const [copied, setCopied] = useState(false);

  const [create, { isLoading }] = useCreateExternalWebhookMutation();

  const reset = () => {
    setName("");
    setUrl("");
    setEvents(DEFAULT_EVENTS);
    setCreated(null);
    setCopied(false);
  };

  const close = () => {
    reset();
    onClose();
  };

  const finish = () => {
    const row = created;
    reset();
    onClose();
    if (row && onConnected) onConnected(row);
  };

  const urlLooksRight = /^https?:\/\/\S+/i.test(url.trim());

  const submit = async () => {
    if (!urlLooksRight) {
      toast.error(t("webhook_conn_url_invalid", "Enter the full address, starting with https://"));
      return;
    }
    if (events.length === 0) {
      toast.error(t("webhook_conn_pick_event", "Turn on at least one event."));
      return;
    }
    try {
      const result = await create({
        name: name.trim() || webhookHost(url.trim()),
        url: url.trim(),
        events,
      }).unwrap();
      if (!result.data) throw new Error("no data");
      setCreated(result.data);
    } catch (error) {
      toast.error(errorText(error, t("webhook_conn_create_failed", "Could not connect. Please check the address and try again.")));
    }
  };

  const copySecret = async () => {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.secret);
      setCopied(true);
      toast.success(t("copied", "Copied"));
    } catch {
      toast.error(t("api_key_copy_failed", "Could not copy automatically — select the key above and copy it manually."));
    }
  };

  if (created) {
    const host = webhookHost(created.url);
    return (
      <Dialog open={open} onOpenChange={(next) => !next && finish()}>
        <DialogContent className="sm:max-w-lg!">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-primary dark:bg-(--dark-body)">
                <Check size={16} />
              </span>
              {t("webhook_conn_ready", "{{host}} is connected", { host })}
            </DialogTitle>
            <DialogDescription>{t("webhook_conn_ready_desc", "Wapzio will send the events you chose to this address. One last thing for your developer:")}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-1">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">{t("webhook_conn_secret", "Signing secret")}</p>
              <code className="block w-full cursor-text select-all break-all rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 font-mono text-xs leading-relaxed text-slate-800 dark:border-(--card-border-color) dark:bg-(--dark-body) dark:text-emerald-400">
                {created.secret}
              </code>
            </div>

            <ol className="space-y-2 text-sm text-slate-700 dark:text-gray-300">
              <li className="flex gap-2"><span className="font-semibold text-primary">1.</span> {t("webhook_conn_step_1", "Copy the secret above.")}</li>
              <li className="flex gap-2">
                <span className="font-semibold text-primary">2.</span>
                <span>{t("webhook_conn_step_2", "Give it to whoever looks after {{host}}. Their code uses it to check each event really came from Wapzio.", { host })}</span>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold text-primary">3.</span>
                <span>{t("webhook_conn_step_3", "Open Manage and click Send a test — the tile turns green when {{host}} answers.", { host })}</span>
              </li>
            </ol>

            <p className="text-xs text-slate-500 dark:text-gray-400">
              {t("webhook_conn_secret_later", "You can see this secret again any time under Manage → Advanced settings.")}
            </p>
          </div>

          <DialogFooter>
            <div className="flex w-full gap-2">
              <Button variant="outline" onClick={copySecret} className="h-11 flex-1 gap-2">
                {copied ? <Check size={16} className="text-primary" /> : <Copy size={16} />}
                {copied ? t("copied", "Copied") : t("webhook_conn_copy_secret", "Copy secret")}
              </Button>
              <Button onClick={finish} className="h-11 flex-1">
                {t("done", "Done")}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="sm:max-w-lg! max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Globe size={18} className="text-primary" />
            {t("webhook_conn_connect_title", "Connect your website or server")}
          </DialogTitle>
          <DialogDescription>
            {t("webhook_conn_connect_desc", "Wapzio will send WhatsApp events (new messages, delivery updates, COD answers) to an address on your site as they happen.")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <Label htmlFor="webhook-conn-new-url">{t("webhook_conn_url_label", "Address to send events to")}</Label>
            <Input
              id="webhook-conn-new-url"
              value={url}
              placeholder="https://yourwebsite.com/wapzio-events"
              onChange={(e) => setUrl(e.target.value)}
              autoFocus
            />
            <p className="text-xs text-slate-500 dark:text-gray-400">
              {t("webhook_conn_url_help", "Ask your developer for this. It must be reachable from the internet (not localhost).")}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="webhook-conn-new-name">{t("api_conn_name_label", "Name it (optional)")}</Label>
            <Input
              id="webhook-conn-new-name"
              value={name}
              placeholder={urlLooksRight ? webhookHost(url.trim()) : t("webhook_conn_name_placeholder", "e.g. My website")}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>{t("webhook_conn_which_events", "What to send")}</Label>
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-(--card-border-color) dark:border-(--card-border-color)">
              {WEBHOOK_EVENT_COPY.map((event) => {
                const on = events.includes(event.id);
                return (
                  <li key={event.id} className="flex items-start justify-between gap-4 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{event.label}</p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-gray-400">{event.description}</p>
                    </div>
                    <Switch
                      checked={on}
                      onCheckedChange={(next) => setEvents((prev) => (next ? [...new Set([...prev, event.id])] : prev.filter((e) => e !== event.id)))}
                      aria-label={event.label}
                    />
                  </li>
                );
              })}
            </ul>
            <p className="text-xs text-slate-500 dark:text-gray-400">{t("webhook_conn_events_later", "You can change these any time.")}</p>
          </div>

          {urlLooksRight && (
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-(--card-border-color)">
              <ProviderLogo providerKey="webhook" name={name.trim() || webhookHost(url.trim())} size={28} />
              <p className="text-xs text-slate-500 dark:text-gray-400">
                {t("webhook_conn_preview", "A tile for {{name}} appears on this page and turns green once {{host}} receives its first event.", {
                  name: name.trim() || webhookHost(url.trim()),
                  host: webhookHost(url.trim()),
                })}
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={close} disabled={isLoading}>
            {t("cancel", "Cancel")}
          </Button>
          <Button onClick={submit} disabled={!urlLooksRight || events.length === 0 || isLoading} className="min-w-36 gap-2">
            {isLoading && <Loader2 size={16} className="animate-spin" />}
            {t("integrations_connect", "Connect")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConnectWebhookDialog;
