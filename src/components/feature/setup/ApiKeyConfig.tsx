"use client";

import { Button } from "@/src/elements/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/elements/ui/card";
import { Input } from "@/src/elements/ui/input";
import { ApiKeyConfigProps } from "@/src/types/components";
import { AlertTriangle, Eye, EyeOff, Key, Loader2, PlugZap, ShieldCheck } from "lucide-react";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

/**
 * A first-pass sanity check, in the browser, while they type.
 *
 * Deliberately NOT the authority — the server runs the same class of check
 * and then asks the provider, and that is what decides whether the key is
 * stored. This exists only so the obvious mistakes (a phone number, an email,
 * a value with a line break in it) are called out before the tenant presses
 * Save and waits on a round trip to be told.
 *
 * Kept loose on purpose. Anything it is unsure about it stays quiet on, and
 * lets the server have the argument.
 */
const localComplaint = (key: string): string | null => {
  if (!key) return null;
  if (/\s/.test(key)) return "That has spaces or a line break in it — an API key is one unbroken string.";
  if (/^[+\d][\d\s()-]*$/.test(key)) return "That looks like a phone number, not an API key.";
  if (key.includes("@") && /\.[a-z]{2,}$/i.test(key)) return "That looks like an email address, not an API key.";
  if (key.length < 16) return "That is too short to be an API key — check you copied all of it.";
  return null;
};

const ApiKeyConfig: React.FC<ApiKeyConfigProps> = ({ value, onChange, onTest, isTesting, canTest, isDirty }) => {
  const { t } = useTranslation();
  const [showApiKey, setShowApiKey] = useState(false);

  const complaint = localComplaint(value);

  return (
    <>
      <Card className="border dark:border-(--card-border-color) shadow-sm bg-white dark:bg-(--card-color)">
        <CardHeader className="flex flex-row items-center gap-4 pb-0!">
          <div className="p-3 rounded-lg bg-primary text-white shadow-lg shadow-primary/20">
            <Key size={24} />
          </div>
          <div className="flex-1">
            <CardTitle className="text-xl">{t("setup_api_key")}</CardTitle>
            <CardDescription>{t("secure_authentication")}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="relative group">
            <Input
              type={showApiKey ? "text" : "password"}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={t("api_key_placeholder")}
              className={`h-12 bg-slate-50 pr-14.75 dark:bg-(--page-body-bg) rounded-lg focus-visible:ring-primary ${complaint ? "border-red-400 dark:border-red-500/60 focus-visible:ring-red-400" : "border-slate-100 dark:border-(--card-border-color)"}`}
            />
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowApiKey(!showApiKey)} className="absolute right-2 top-1/2 -translate-y-1/2 h-8 bg-white dark:hover:bg-(--table-hover) dark:text-gray-400 dark:bg-(--card-color) rounded-lg text-slate-500 px-1">
              {showApiKey ? (
                <>
                  <EyeOff size={16} />
                </>
              ) : (
                <>
                  <Eye size={16} />
                </>
              )}
            </Button>
          </div>

          {complaint && (
            <div className="flex items-start gap-2 text-xs text-red-600 dark:text-red-400">
              <AlertTriangle size={14} className="shrink-0 mt-0.5" />
              <span>{complaint}</span>
            </div>
          )}

          {/* Only offered once a model is chosen: a key can only be tested
              against the provider it belongs to. */}
          {onTest && (
            <Button
              type="button"
              variant="outline"
              onClick={onTest}
              disabled={!canTest || !!complaint || isTesting || !value}
              className="w-full h-10 rounded-lg gap-2 text-sm font-medium"
            >
              {isTesting ? <Loader2 size={15} className="animate-spin" /> : <PlugZap size={15} />}
              {isTesting
                ? t("ai_key_testing", { defaultValue: "Checking with provider..." })
                : t("ai_key_test", { defaultValue: "Test key" })}
            </Button>
          )}

          {isDirty && value && !complaint && (
            <p className="text-[11px] text-amber-600 dark:text-amber-400">
              {t("ai_key_dirty_hint", {
                defaultValue: "This key has not been saved yet. Save or test it to confirm it works.",
              })}
            </p>
          )}

          <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50/50 dark:bg-blue-500/5 border border-blue-100 dark:border-blue-500/10 text-blue-600 dark:text-blue-400">
            <ShieldCheck size={18} className="shrink-0" />
            <span className="text-xs font-medium">{t("credentials_encryption_notice")}</span>
          </div>
        </CardContent>
      </Card>
    </>
  );
};

export default ApiKeyConfig;
