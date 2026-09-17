/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { AlertTriangle, CheckCircle2, Copy, KeyRound, Loader2, ShieldCheck, ShieldOff } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import Can from "@/src/components/shared/Can";
import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Switch } from "@/src/elements/ui/switch";
import {
  useRevealStoreSigningSecretMutation,
  useSetStoreSignatureRequirementMutation,
} from "@/src/redux/api/ecommerceStoreApi";
import ConfirmModal from "@/src/shared/ConfirmModal";
import type { EcommerceStore } from "@/src/types/ecommerce";

const copy = async (value: string, label: string) => {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copied`);
  } catch {
    toast.error("Could not copy — select the text and copy it by hand");
  }
};

const time = (value?: string | null) => (value ? new Date(value).getTime() : 0);
const when = (value?: string | null) => (value ? new Date(value).toLocaleString() : "");

const NODE_EXAMPLE = `const body = JSON.stringify(cart);
const timestamp = Math.floor(Date.now() / 1000).toString();
const signature = "sha256=" + crypto
  .createHmac("sha256", SIGNING_SECRET)
  .update(\`\${timestamp}.\${body}\`)
  .digest("hex");

await fetch(INGEST_URL, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Wapzio-Timestamp": timestamp,
    "X-Wapzio-Signature": signature,
  },
  body, // the exact string that was signed
});`;

const PHP_EXAMPLE = `$body = json_encode($cart);
$timestamp = (string) time();
$signature = 'sha256=' . hash_hmac('sha256', $timestamp . '.' . $body, SIGNING_SECRET);

// POST $body to the ingest URL with headers:
//   Content-Type: application/json
//   X-Wapzio-Timestamp: $timestamp
//   X-Wapzio-Signature: $signature`;

/**
 * Where a store stands on signed requests, and the controls to change it.
 *
 * The status line is built from what has actually arrived, because the question a
 * merchant needs answered before making signatures mandatory is "is my integration
 * already signing correctly?" — not what the setting says.
 */
const StoreSigningPanel = ({ store }: { store: EcommerceStore }) => {
  const [revealSecret, { isLoading: isRevealing }] = useRevealStoreSigningSecretMutation();
  const [setRequirement, { isLoading: isSaving }] = useSetStoreSignatureRequirementMutation();

  const [secret, setSecret] = useState<string | null>(null);
  const [example, setExample] = useState<"node" | "php">("node");
  const [pendingConfirm, setPendingConfirm] = useState<string | null>(null);

  const custom = store.custom || ({} as EcommerceStore["custom"]);
  const required = !!custom.require_signature;
  const isWoo = store.platform === "woocommerce";

  const signedAt = time(custom.last_signed_at);
  const unsignedAt = time(custom.last_unsigned_at);
  const failedAt = time(custom.last_signature_error_at);

  let status: { tone: "ok" | "warn" | "idle"; text: string };
  if (failedAt && failedAt > signedAt && failedAt >= unsignedAt) {
    status = {
      tone: "warn",
      text: `Signed requests are failing${required ? " and being rejected" : ""} — ${custom.last_signature_error} (${when(custom.last_signature_error_at)})`,
    };
  } else if (unsignedAt && unsignedAt > signedAt) {
    status = {
      tone: "warn",
      text: `Unsigned requests ${required ? "are being rejected" : "are still arriving"} — last ${when(custom.last_unsigned_at)}`,
    };
  } else if (signedAt) {
    status = { tone: "ok", text: `Signed requests verified — last ${when(custom.last_signed_at)}` };
  } else {
    status = { tone: "idle", text: "No signed request received yet" };
  }

  const toneClass = {
    ok: "text-emerald-700 dark:text-emerald-400",
    warn: "text-amber-700 dark:text-amber-400",
    idle: "text-slate-500 dark:text-gray-400",
  }[status.tone];

  const StatusIcon = status.tone === "ok" ? CheckCircle2 : status.tone === "warn" ? AlertTriangle : ShieldOff;

  const applyRequirement = async (next: boolean, confirm = false) => {
    try {
      const result = await setRequirement({ id: store._id, required: next, ...(confirm ? { confirm: true } : {}) }).unwrap();
      toast.success(result?.message || (next ? "Signed requests required" : "Signed requests optional"));
      setPendingConfirm(null);
    } catch (error: any) {
      // Turning it on while the store's latest traffic is not correctly signed is
      // allowed, but only after saying what it will reject.
      if (error?.status === 409 && error?.data?.code === "SIGNATURE_NOT_VERIFIED") {
        setPendingConfirm(error.data.message);
        return;
      }
      toast.error(error?.data?.message || error?.data?.error || "Could not change the signing requirement");
    }
  };

  const handleReveal = async () => {
    try {
      const result = await revealSecret(store._id).unwrap();
      setSecret(result?.data?.signing_secret || null);
    } catch (error: any) {
      toast.error(error?.data?.message || error?.data?.error || "Could not read the signing secret");
    }
  };

  return (
    <div className="mt-3 border-t border-slate-200 dark:border-(--card-border-color) pt-3">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <ShieldCheck size={12} /> Request signing
        </span>
        <Can permission="update.ecommerce_stores">
          <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-gray-300">
            Only accept signed requests
            <Switch
              checked={required}
              disabled={isSaving}
              onCheckedChange={(checked) => applyRequirement(checked)}
            />
          </label>
        </Can>
      </div>

      <p className={`mt-1.5 flex items-start gap-1.5 text-[11px] ${toneClass}`}>
        <StatusIcon size={12} className="mt-px shrink-0" />
        <span className="break-words">{status.text}</span>
      </p>

      {isWoo ? (
        <p className="mt-1.5 text-[11px] text-slate-400">
          Wapzio Connect 1.1.0 and later sign every request automatically
          {store.woocommerce?.plugin_version ? ` — this shop reports v${store.woocommerce.plugin_version}.` : "."}
        </p>
      ) : (
        <>
          <p className="mt-1.5 text-[11px] text-slate-400">
            Sign each request with this store&apos;s secret so a leaked ingest URL alone cannot post carts. Once the
            status above shows verified requests, turn on &quot;Only accept signed requests&quot;.
          </p>
          <Can permission="update.ecommerce_stores">
            <Button variant="outline" size="sm" className="mt-2 h-7 gap-1.5 text-[11px]" disabled={isRevealing} onClick={handleReveal}>
              {isRevealing ? <Loader2 size={12} className="animate-spin" /> : <KeyRound size={12} />}
              Show signing secret
            </Button>
          </Can>
        </>
      )}

      <Dialog open={!!secret} onOpenChange={(open) => !open && setSecret(null)}>
        <DialogContent className="sm:max-w-xl!">
          <DialogHeader>
            <DialogTitle>Signing secret — {store.name}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Secret</span>
                <Button variant="ghost" size="sm" className="h-6 gap-1 px-2 text-[11px]" onClick={() => secret && copy(secret, "Signing secret")}>
                  <Copy size={11} /> Copy
                </Button>
              </div>
              <code className="mt-1 block break-all rounded-md border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--table-hover) p-2 text-[12px] text-slate-700 dark:text-gray-200">
                {secret}
              </code>
              <p className="mt-1.5 text-[11px] text-amber-700 dark:text-amber-400">
                Keep this on the store&apos;s server only. Never put it in browser JavaScript — anyone who reads it can
                sign requests as this store. Rotate token replaces it.
              </p>
            </div>

            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">How to sign</span>
              <p className="mt-1 text-[12px] text-slate-600 dark:text-gray-300">
                Send two headers with every request. The signature is an HMAC-SHA256 of the timestamp, a dot, and the
                exact body you send, using the secret above. Timestamps more than 5 minutes old are refused.
              </p>
              <div className="mt-2 flex gap-1">
                {(["node", "php"] as const).map((lang) => (
                  <Button
                    key={lang}
                    size="sm"
                    variant={example === lang ? "default" : "outline"}
                    className="h-7 px-3 text-[11px]"
                    onClick={() => setExample(lang)}
                  >
                    {lang === "node" ? "Node.js" : "PHP"}
                  </Button>
                ))}
              </div>
              <pre className="mt-2 max-h-64 overflow-auto rounded-md border border-slate-200 dark:border-(--card-border-color) bg-slate-900 p-3 text-[11px] leading-relaxed text-slate-100">
                {example === "node" ? NODE_EXAMPLE : PHP_EXAMPLE}
              </pre>
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-gray-400">
                Every response says <code>&quot;signature&quot;: &quot;verified&quot;</code> when it worked, or explains what
                to fix.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmModal
        isOpen={!!pendingConfirm}
        onClose={() => setPendingConfirm(null)}
        onConfirm={() => applyRequirement(true, true)}
        title="Require signed requests?"
        subtitle={pendingConfirm || ""}
        confirmText="Turn on anyway"
        variant="warning"
        isLoading={isSaving}
      />
    </div>
  );
};

export default StoreSigningPanel;
