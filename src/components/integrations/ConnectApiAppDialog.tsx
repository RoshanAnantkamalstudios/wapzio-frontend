"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { useCreateApiConnectionMutation, type ApiPlatform } from "@/src/redux/api/integrationApi";
import { AlertTriangle, Check, Copy, KeyRound, Loader2 } from "lucide-react";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import ProviderLogo from "./ProviderLogo";
import { errorText } from "./helpers";

interface ConnectApiAppDialogProps {
  open: boolean;
  platforms: ApiPlatform[];
  publicApiBaseUrl: string;
  onClose: () => void;
}

/**
 * Two screens: which platform + a name, then the key — shown exactly once —
 * with the three things to do with it. The key cannot be dismissed by an
 * outside click or Escape, because there is no second look.
 */
const ConnectApiAppDialog: React.FC<ConnectApiAppDialogProps> = ({ open, platforms, publicApiBaseUrl, onClose }) => {
  const { t } = useTranslation();
  const [platformKey, setPlatformKey] = useState("");
  const [name, setName] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [revealed, setRevealed] = useState<{ key: string; platformName: string; baseUrl: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const [create, { isLoading }] = useCreateApiConnectionMutation();

  const platform = platforms.find((p) => p.key === platformKey) || null;

  const reset = () => {
    setPlatformKey("");
    setName("");
    setNameTouched(false);
    setRevealed(null);
    setCopied(false);
  };

  const close = () => {
    reset();
    onClose();
  };

  const choosePlatform = (key: string) => {
    setPlatformKey(key);
    // The platform name is the obvious default; keep whatever the user typed.
    if (!nameTouched) setName(platforms.find((p) => p.key === key)?.name || "");
  };

  const submit = async () => {
    if (!platform) return;
    try {
      const result = await create({ name: name.trim() || platform.name, platform: platform.key }).unwrap();
      if (!result.data?.api_key) throw new Error("no key");
      setRevealed({ key: result.data.api_key, platformName: platform.name, baseUrl: result.data.public_api?.base_url || publicApiBaseUrl });
    } catch (error) {
      toast.error(errorText(error, t("api_conn_create_failed", "The key could not be created. Please try again.")));
    }
  };

  const copyKey = async () => {
    if (!revealed) return;
    try {
      await navigator.clipboard.writeText(revealed.key);
      setCopied(true);
      toast.success(t("copied", "Copied"));
    } catch {
      toast.error(t("api_key_copy_failed", "Could not copy automatically — select the key above and copy it manually."));
    }
  };

  if (revealed) {
    return (
      <Dialog open={open} onOpenChange={() => { /* closed only through the button below */ }}>
        <DialogContent className="sm:max-w-lg!" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-primary dark:bg-(--dark-body)">
                <KeyRound size={16} />
              </span>
              {t("api_conn_key_ready", "Your key for {{platform}}", { platform: revealed.platformName })}
            </DialogTitle>
            <DialogDescription>{t("api_conn_key_ready_desc", "Copy it now — this is the only time it is shown.")}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-1">
            <code className="block w-full cursor-text select-all break-all rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 font-mono text-xs leading-relaxed text-slate-800 dark:border-(--card-border-color) dark:bg-(--dark-body) dark:text-emerald-400">
              {revealed.key}
            </code>

            <ol className="space-y-2 text-sm text-slate-700 dark:text-gray-300">
              <li className="flex gap-2"><span className="font-semibold text-primary">1.</span> {t("api_conn_step_1", "Copy the key above.")}</li>
              <li className="flex gap-2">
                <span className="font-semibold text-primary">2.</span>
                <span>{t("api_conn_step_2", "Open {{platform}}, find its WhatsApp / Wapzio API settings, and paste the key where it asks for an API key or token.", { platform: revealed.platformName })}</span>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold text-primary">3.</span>
                <span>
                  {t("api_conn_step_3", "If it also asks for an address, use:")}{" "}
                  <code className="break-all rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-(--dark-body)">{revealed.baseUrl}</code>
                </span>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold text-primary">4.</span>
                <span>
                  {t("api_conn_step_4", "To confirm it works, {{platform}} (or its developer) can call", { platform: revealed.platformName })}{" "}
                  <code className="break-all rounded bg-slate-100 px-1 py-0.5 text-xs dark:bg-(--dark-body)">{revealed.baseUrl}/verify</code>{" "}
                  {t("api_conn_step_4_tail", "with the key — it answers with your account name.")}
                </span>
              </li>
            </ol>

            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-500/30 dark:bg-amber-500/10">
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                {t("api_conn_key_warning", "Wapzio keeps only a scrambled copy, so the key cannot be shown again. If it is lost, disconnect and connect again for a new one.")}
              </p>
            </div>

            <p className="text-xs text-slate-500 dark:text-gray-400">
              {t("api_conn_turns_green", "The tile turns green the moment {{platform}} makes its first call.", { platform: revealed.platformName })}
            </p>
          </div>

          <DialogFooter>
            <div className="flex w-full gap-2">
              <Button variant="outline" onClick={copyKey} className="h-11 flex-1 gap-2">
                {copied ? <Check size={16} className="text-primary" /> : <Copy size={16} />}
                {copied ? t("copied", "Copied") : t("copy_api_key", "Copy API Key")}
              </Button>
              <Button onClick={close} className="h-11 flex-1">
                {copied ? t("done", "Done") : t("api_key_saved_it", "I have saved it")}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="sm:max-w-md!">
        <DialogHeader>
          <DialogTitle>{t("api_conn_connect_title", "Connect an app to Wapzio")}</DialogTitle>
          <DialogDescription>
            {t("api_conn_connect_desc", "For a CRM or automation tool that will send WhatsApp through Wapzio. You get a key to paste into it.")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <Label>{t("api_conn_which_platform", "Which platform?")}</Label>
            <Select value={platformKey} onValueChange={choosePlatform}>
              <SelectTrigger className="h-11 w-full">
                <SelectValue placeholder={t("api_conn_choose_platform", "Choose a platform")} />
              </SelectTrigger>
              <SelectContent>
                {platforms.map((p) => (
                  <SelectItem key={p.key} value={p.key}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="api-conn-new-name">{t("api_conn_name_label", "Name it (optional)")}</Label>
            <Input
              id="api-conn-new-name"
              value={name}
              placeholder={platform?.name || t("api_conn_name_placeholder", "e.g. Sales CRM")}
              onChange={(e) => {
                setName(e.target.value);
                setNameTouched(true);
              }}
            />
          </div>

          {platform && (
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-(--card-border-color)">
              <ProviderLogo providerKey={platform.key} name={platform.name} color={platform.color} size={28} />
              <p className="text-xs text-slate-500 dark:text-gray-400">
                {t("api_conn_preview", "A tile for {{name}} appears on this page and turns green when it starts calling.", { name: name.trim() || platform.name })}
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={close} disabled={isLoading}>
            {t("cancel", "Cancel")}
          </Button>
          <Button onClick={submit} disabled={!platform || isLoading} className="min-w-36 gap-2">
            {isLoading && <Loader2 size={16} className="animate-spin" />}
            {t("api_conn_create_key", "Create key")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConnectApiAppDialog;
