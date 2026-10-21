/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Button } from "@/src/elements/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import BuildWithAiButton from "@/src/components/shared/BuildWithAiButton";
import { useAiFixTemplateMutation } from "@/src/redux/api/templateApi";
import { ROUTES } from "@/src/constants/route";
import { TEMPLATE_AI_FIX_STORAGE_KEY } from "@/src/data/AiTemplates";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Info,
  Loader2,
  PencilLine,
  Sparkles,
} from "lucide-react";

/**
 * Why Meta rejected this template, and what to do about it.
 *
 * The list used to show a red REJECTED badge and nothing more, even though
 * Meta's reason was already stored on the row. A badge with no reason is a dead
 * end for a non-technical client: they cannot tell a wrong category from a
 * variable formatting problem, so the template sits there unfixed.
 *
 * Two ways out of here, both of which land in the same editor:
 *   - Edit it myself — what already existed, unchanged.
 *   - Fix with AI — a suggested rewrite, shown next to the original before
 *     anything is applied. It submits nothing to Meta; the client reviews the
 *     rewrite in the editor and presses submit themselves.
 */

interface TemplateRejectionModalProps {
  template: any | null;
  wabaId: string;
  platform: string;
  onClose: () => void;
}

export const TemplateRejectionModal: React.FC<TemplateRejectionModalProps> = ({
  template,
  wabaId,
  platform,
  onClose,
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const [fix, setFix] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aiFix, { isLoading }] = useAiFixTemplateMutation();

  if (!template) return null;

  const explained = template.rejection_explained;
  const editHref = `${ROUTES.MessageTemplates}/${wabaId}/edit/${template._id}?platform=${platform}`;

  const runFix = async () => {
    setError(null);
    try {
      const result = await aiFix(template._id).unwrap();
      if (!result?.data?.message_body) throw new Error();
      setFix(result.data);
    } catch (err: any) {
      setError(
        err?.data?.message ||
          err?.data?.error ||
          t("template_fix_failed", "The AI could not rewrite this template. Edit it by hand instead."),
      );
    }
  };

  const openEditorWithFix = () => {
    if (!fix) return;
    try {
      // The template form already knows how to apply this shape — it is the
      // same object the AI template modal hands to handleAISuccess.
      sessionStorage.setItem(
        TEMPLATE_AI_FIX_STORAGE_KEY,
        JSON.stringify({
          template_name: fix.template_name,
          category: fix.category,
          language: fix.language,
          header_text: fix.header_text,
          message_body: fix.message_body,
          footer_text: fix.footer_text,
        }),
      );
    } catch {
      setError(
        t(
          "template_fix_storage_failed",
          "Your browser blocked site storage, so the fix cannot be carried into the editor. Allow site data and try again.",
        ),
      );
      return;
    }
    onClose();
    router.push(`${editHref}&ai_fix=1`);
  };

  const labelClass = "text-[10px] font-bold text-slate-400 uppercase tracking-wider";

  return (
    <Dialog open={!!template} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-2xl! max-w-[calc(100%-2rem)]! gap-0! dark:bg-(--card-color) p-0! overflow-hidden border-none shadow rounded-lg flex flex-col max-h-[92vh]">
        <DialogHeader className="p-6 pb-4 bg-slate-50/50 dark:bg-(--card-color) gap-1">
          <DialogTitle className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <AlertTriangle size={18} className="text-rose-500" />
            {t("template_rejected_title", "Meta rejected this template")}
          </DialogTitle>
          <DialogDescription className="text-slate-500 font-medium break-all">
            {template.template_name}
          </DialogDescription>
        </DialogHeader>

        <div className="sm:p-6 p-4 pt-2! space-y-5 overflow-y-auto table-custom-scrollbar">
          {explained ? (
            <div className="rounded-lg border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 p-4 space-y-2">
              <p className="text-sm font-bold text-rose-800 dark:text-rose-300">{explained.title}</p>
              <p className="text-xs text-rose-700 dark:text-rose-200/80 font-medium leading-relaxed">
                {explained.cause}
              </p>
              <div className="pt-1 border-t border-rose-200/60 dark:border-rose-500/20">
                <p className={labelClass}>{t("template_rejected_fix", "What to change")}</p>
                <p className="text-xs text-rose-700 dark:text-rose-200/80 font-medium leading-relaxed pt-1">
                  {explained.fix}
                </p>
              </div>
              {explained.meta_reason && explained.code !== "OTHER" ? (
                <p className="text-[10px] text-rose-600/70 dark:text-rose-200/50 font-bold uppercase tracking-wider pt-1">
                  {t("template_rejected_meta_said", "Meta's own reason")}: {explained.meta_reason}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) p-4">
              <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
                {t(
                  "template_rejected_no_reason",
                  "Meta did not send a reason for this one. It is nearly always the category not matching the wording, or a variable with no words around it.",
                )}
              </p>
            </div>
          )}

          {fix ? (
            <div className="space-y-4">
              {fix.explanation ? (
                <p className="text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed bg-primary/5 rounded-lg p-4 border border-primary/20">
                  {fix.explanation}
                </p>
              ) : null}

              {fix.changes?.length ? (
                <div className="space-y-1.5">
                  <p className={labelClass}>{t("template_fix_changes", "What the AI changed")}</p>
                  <ul className="space-y-1">
                    {fix.changes.map((c: string, i: number) => (
                      <li key={i} className="text-xs text-slate-600 dark:text-slate-300 font-medium flex items-start gap-2">
                        <Check size={14} className="text-primary mt-0.5 shrink-0" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {fix.category !== fix.original?.category ? (
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-2 bg-amber-50 dark:bg-amber-500/10 rounded-lg p-3">
                  <Info size={14} className="shrink-0" />
                  {t("template_fix_category_changed", "Category changed from {{from}} to {{to}}.", {
                    from: fix.original?.category,
                    to: fix.category,
                  })}
                </p>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <p className={labelClass}>{t("template_fix_before", "Before")}</p>
                  <pre className="whitespace-pre-wrap text-xs text-slate-500 dark:text-slate-400 font-medium bg-slate-50 dark:bg-(--page-body-bg) rounded-lg p-3 border border-slate-200 dark:border-(--card-border-color) max-h-56 overflow-y-auto">
                    {fix.original?.message_body}
                  </pre>
                </div>
                <div className="space-y-1.5">
                  <p className={labelClass}>
                    <Sparkles size={11} className="inline mr-1 text-primary" />
                    {t("template_fix_after", "After")}
                  </p>
                  <pre className="whitespace-pre-wrap text-xs text-slate-700 dark:text-slate-200 font-semibold bg-primary/5 rounded-lg p-3 border border-primary/20 max-h-56 overflow-y-auto">
                    {fix.message_body}
                  </pre>
                </div>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-start gap-2">
                <Info size={14} className="text-primary mt-0.5 shrink-0" />
                {t(
                  "template_fix_nothing_submitted",
                  "Nothing has been changed or sent to Meta. The editor opens with this rewrite applied — check it, then submit it yourself.",
                )}
              </p>
            </div>
          ) : null}

          {error ? (
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-start gap-2">
              <AlertTriangle size={14} className="mt-0.5 shrink-0" />
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 p-4 sm:p-6 pt-0! border-t border-slate-100 dark:border-(--card-border-color)">
          <Button variant="outline" onClick={onClose} className="h-11 font-semibold">
            {t("close", "Close")}
          </Button>

          {/* The manual way out, exactly as it was before any of this existed. */}
          <Button
            variant="outline"
            onClick={() => { onClose(); router.push(editHref); }}
            className="h-11 font-semibold gap-2"
          >
            <PencilLine size={16} />
            {t("template_rejected_edit", "Edit it myself")}
          </Button>

          {fix ? (
            <Button onClick={openEditorWithFix} className="h-11 font-bold gap-2">
              {t("template_fix_open", "Open the editor with this fix")}
              <ArrowRight size={16} />
            </Button>
          ) : isLoading ? (
            <Button disabled className="h-11 font-bold gap-2">
              <Loader2 size={16} className="animate-spin" />
              {t("template_fix_working", "Rewriting…")}
            </Button>
          ) : (
            <BuildWithAiButton
              onClick={runFix}
              purpose="templates:fix_rejected_with_ai"
              label={t("template_fix_with_ai", "Fix with AI")}
              what={t("template_fix_manual_what", "you can edit the template yourself")}
              variant="default"
              className="h-11 px-4 gap-2 rounded-lg font-bold"
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TemplateRejectionModal;
