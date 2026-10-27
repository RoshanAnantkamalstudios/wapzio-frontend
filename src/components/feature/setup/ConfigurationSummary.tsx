"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/src/elements/ui/card";
import { ConfigurationSummaryProps } from "@/src/types/components";
import { AlertTriangle, CheckCircle2, HelpCircle, Sparkles, Zap } from "lucide-react";
import Image from "next/image";
import React from "react";
import { useTranslation } from "react-i18next";

/**
 * What is actually set up, as opposed to what has been typed.
 *
 * The API status line used to read `hasApiKey` — any non-empty string — and
 * print "Connected" in green beside a lock icon promising the credential was
 * encrypted end to end. A tenant pasted their WhatsApp number into the key
 * box and this card told them they were live. Every AI feature then failed
 * with a provider error, on a screen insisting nothing was wrong.
 *
 * It now reports the provider's own verdict, and distinguishes the two states
 * that are not "connected" but are also not "broken": a key nobody has
 * checked yet, and a key that has been edited since it was checked.
 */
const ConfigurationSummary: React.FC<ConfigurationSummaryProps> = ({
  currentModel,
  hasApiKey,
  keyStatus = "unverified",
  keyError,
  verifiedAt,
  isDirty,
}) => {
  const { t } = useTranslation();

  const state = (() => {
    if (!hasApiKey) {
      return {
        dot: "bg-slate-700",
        text: "text-slate-500",
        icon: null,
        label: t("not_configured"),
        detail: null as string | null,
      };
    }
    // An edited key says nothing about the saved one, so the saved verdict is
    // withheld rather than shown against a value it does not describe.
    if (isDirty) {
      return {
        dot: "bg-amber-400",
        text: "text-amber-400",
        icon: <HelpCircle size={13} className="text-amber-400" />,
        label: t("ai_key_unsaved", { defaultValue: "Not saved yet" }),
        detail: t("ai_key_unsaved_detail", {
          defaultValue: "Save to check this key with the provider.",
        }),
      };
    }
    if (keyStatus === "valid") {
      return {
        dot: "bg-primary shadow-[0_0_8px_rgba(16,185,129,0.5)]",
        text: "text-primary",
        icon: <CheckCircle2 size={13} className="text-primary" />,
        label: t("connected"),
        detail: verifiedAt
          ? t("ai_key_verified_on", {
              defaultValue: "Verified {{date}}",
              date: new Date(verifiedAt).toLocaleString(),
            })
          : null,
      };
    }
    if (keyStatus === "invalid") {
      return {
        dot: "bg-red-500",
        text: "text-red-400",
        icon: <AlertTriangle size={13} className="text-red-400" />,
        label: t("ai_key_rejected", { defaultValue: "Rejected by provider" }),
        detail: keyError || null,
      };
    }
    return {
      dot: "bg-amber-400",
      text: "text-amber-400",
      icon: <HelpCircle size={13} className="text-amber-400" />,
      label: t("ai_key_unverified", { defaultValue: "Not verified" }),
      // When the check could not complete the provider's words are the useful
      // part — "did not answer in time" is a different problem from a bad key.
      detail:
        keyError ||
        t("ai_key_unverified_detail", {
          defaultValue: "Use Test key to check it with the provider.",
        }),
    };
  })();

  return (
    <Card className="border dark:border-(--card-border-color) shadow-lg bg-slate-900 dark:bg-(--card-color) text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Zap size={100} fill="white" />
      </div>
      <CardHeader className="pb-0!">
        <div className="flex items-center gap-2 mb-2">
          <Zap size={20} className="text-yellow-400 fill-yellow-400/20" />
          <CardTitle className="text-lg font-bold">{t("current_configuration")}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 pt-2">
        <div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-3">{t("active_model")}</span>
          {currentModel ? (
            <div className="flex items-center gap-4 p-3 rounded-lg bg-white/5 border border-white/10 ring-1 ring-white/5">
              <div className="p-2 rounded-lg bg-primary/20 text-primary">{currentModel.icon ? <Image src={currentModel.icon} alt={currentModel.display_name} width={24} height={24} className="object-contain" /> : <Sparkles size={20} />}</div>
              <div>
                <h4 className="font-bold text-sm">{currentModel.display_name}</h4>
                <p className="text-[11px] text-slate-400 truncate max-w-37.5">{currentModel.description}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500 italic">{t("no_model_selected")}</p>
          )}
        </div>

        <div className="pt-4 border-t border-white/10">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">{t("api_status")}</span>
          <div className="flex items-center gap-2 mt-1">
            <div className={`h-2.5 w-2.5 rounded-full ${state.dot}`} />
            <span className={`text-sm font-medium flex items-center gap-1.5 ${state.text}`}>
              {state.icon}
              {state.label}
            </span>
          </div>
          {state.detail && (
            <p className="text-[11px] text-slate-400 mt-2 leading-relaxed break-words">{state.detail}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ConfigurationSummary;
