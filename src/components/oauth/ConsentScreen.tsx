/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Bot, Check, ShieldCheck, X } from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { Card, CardContent } from "@/src/elements/ui/card";
import { Skeleton } from "@/src/elements/ui/skeleton";
import { formatDateTime } from "@/src/utils";
import {
  useGetOAuthConsentQuery,
  useApproveOAuthConsentMutation,
  useDenyOAuthConsentMutation
} from "@/src/redux/api/oauthConsentApi";
import type { OAuthConsentStatus } from "@/src/types/oauth";

const STATUS_MESSAGE: Record<Exclude<OAuthConsentStatus, "pending">, string> = {
  approved: "This connection was already approved. The assistant should be connected now.",
  denied: "This connection request was already denied.",
  expired: "This request expired before it was answered. Ask the assistant to try connecting again.",
  consumed: "This connection was already completed."
};

const ConsentScreen = ({ txn }: { txn: string }) => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetOAuthConsentQuery(txn, { skip: !txn });
  const [approve, { isLoading: approving }] = useApproveOAuthConsentMutation();
  const [deny, { isLoading: denying }] = useDenyOAuthConsentMutation();
  const [redirecting, setRedirecting] = useState(false);

  const goToRedirect = (url: string) => {
    setRedirecting(true);
    window.location.href = url;
  };

  const handleApprove = async () => {
    try {
      const res = await approve(txn).unwrap();
      goToRedirect(res.data.redirect_url);
    } catch (err: any) {
      toast.error(err?.data?.message || t("oauth_approve_failed", "Could not approve this connection."));
    }
  };

  const handleDeny = async () => {
    try {
      const res = await deny(txn).unwrap();
      goToRedirect(res.data.redirect_url);
    } catch (err: any) {
      toast.error(err?.data?.message || t("oauth_deny_failed", "Could not deny this connection."));
    }
  };

  if (!txn) {
    return (
      <ConsentShell>
        <p className="text-sm text-slate-600 dark:text-gray-400 text-center">
          {t("oauth_missing_txn", "This link is missing information. Ask the assistant to try connecting again.")}
        </p>
      </ConsentShell>
    );
  }

  if (isLoading) {
    return (
      <ConsentShell>
        <div className="space-y-3">
          <Skeleton className="h-6 w-2/3 mx-auto" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-10 w-full mt-4" />
        </div>
      </ConsentShell>
    );
  }

  if (isError || !data?.success) {
    return (
      <ConsentShell>
        <p className="text-sm text-slate-600 dark:text-gray-400 text-center">
          {t("oauth_not_found", "This connection request was not found. It may have already been used, or the link is incomplete.")}
        </p>
      </ConsentShell>
    );
  }

  const consent = data.data;

  if (consent.status !== "pending") {
    return (
      <ConsentShell>
        <p className="text-sm text-slate-600 dark:text-gray-400 text-center">
          {STATUS_MESSAGE[consent.status]}
        </p>
      </ConsentShell>
    );
  }

  if (redirecting) {
    return (
      <ConsentShell>
        <div className="flex flex-col items-center gap-3 py-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-600 dark:text-gray-400">{t("oauth_redirecting", "Redirecting back to the assistant…")}</p>
        </div>
      </ConsentShell>
    );
  }

  return (
    <ConsentShell>
      <div className="flex flex-col items-center text-center gap-2">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-primary flex items-center justify-center">
          <Bot size={28} />
        </div>
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">
          {t("oauth_wants_access", "{{client}} wants to access your Wapzio account", { client: consent.client_name })}
        </h1>
        <p className="text-xs text-slate-500 dark:text-gray-500">
          {t("oauth_requested_at", "Requested {{when}}", { when: formatDateTime(consent.requested_at) })}
        </p>
      </div>

      <div className="mt-5 space-y-2">
        {consent.scopes.map((s) => (
          <div key={s.scope} className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--dark-body) px-3 py-2.5">
            <ShieldCheck size={16} className="text-primary shrink-0 mt-0.5" />
            <p className="text-sm text-slate-700 dark:text-gray-300 text-left">{s.label}</p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs text-slate-500 dark:text-gray-500 text-center leading-relaxed">
        {t("oauth_send_note", "Sending a campaign always needs a separate approval from you, even with this permission granted.")}
      </p>

      <div className="mt-5 flex gap-2">
        <Button variant="outline" onClick={handleDeny} disabled={approving || denying} className="flex-1 rounded-lg h-11 flex items-center justify-center gap-2 text-red-600 hover:text-red-600">
          <X size={16} />
          {denying ? t("oauth_denying", "Denying…") : t("oauth_deny", "Deny")}
        </Button>
        <Button onClick={handleApprove} disabled={approving || denying} className="flex-1 rounded-lg h-11 text-white flex items-center justify-center gap-2">
          <Check size={16} />
          {approving ? t("oauth_approving", "Connecting…") : t("oauth_allow", "Allow")}
        </Button>
      </div>
    </ConsentShell>
  );
};

const ConsentShell = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-[70vh] flex items-center justify-center p-4">
    <Card className="w-full max-w-105 dark:bg-(--card-color) dark:border-(--card-border-color)">
      <CardContent className="p-6">{children}</CardContent>
    </Card>
  </div>
);

export default ConsentScreen;
