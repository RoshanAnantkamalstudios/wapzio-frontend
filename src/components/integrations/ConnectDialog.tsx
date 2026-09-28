"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Label } from "@/src/elements/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import type { IntegrationProvider } from "@/src/redux/api/integrationApi";
import { Loader2 } from "lucide-react";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import ProviderLogo from "./ProviderLogo";

interface ConnectDialogProps {
  provider: IntegrationProvider | null;
  open: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (answers: Record<string, string>) => void;
}

/**
 * Shown only for platforms that need one answer before the vendor login
 * (Zoho: which regional cloud). Everything else goes straight to the vendor.
 */
const ConnectDialog: React.FC<ConnectDialogProps> = ({ provider, open, isSubmitting, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [answers, setAnswers] = useState<Record<string, string>>({});

  // Answers start from the question defaults each time a different platform
  // is being connected. Reset during render (guarded) rather than in an effect.
  const [answersFor, setAnswersFor] = useState<string>("");
  const providerKey = provider?.key || "";
  if (providerKey !== answersFor) {
    setAnswersFor(providerKey);
    const defaults: Record<string, string> = {};
    for (const question of provider?.connect_questions || []) {
      defaults[question.key] = question.default || question.options?.[0]?.value || "";
    }
    setAnswers(defaults);
  }

  if (!provider) return null;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-md!">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <ProviderLogo providerKey={provider.key} name={provider.name} color={provider.brand_color} size={32} />
            <DialogTitle>{t("integrations_connect_title", "Connect {{name}}", { name: provider.name })}</DialogTitle>
          </div>
          <DialogDescription>
            {t("integrations_connect_question_intro", "One quick question, then you will be taken to {{name}} to allow access.", { name: provider.name })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {(provider.connect_questions || []).map((question) => (
            <div key={question.key} className="space-y-2">
              <Label>{question.label}</Label>
              <Select value={answers[question.key] || ""} onValueChange={(value) => setAnswers((prev) => ({ ...prev, [question.key]: value }))}>
                <SelectTrigger className="h-11 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {question.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {question.help && <p className="text-xs text-slate-500 dark:text-gray-400">{question.help}</p>}
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            {t("cancel", "Cancel")}
          </Button>
          <Button onClick={() => onSubmit(answers)} disabled={isSubmitting} className="min-w-40">
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {t("integrations_continue_to", "Continue to {{name}}", { name: provider.name })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConnectDialog;
