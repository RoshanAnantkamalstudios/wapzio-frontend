"use client";

import { Button } from "@/src/elements/ui/button";
import { Checkbox } from "@/src/elements/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Template } from "@/src/types/components";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { useState } from "react";

const CONFIRM_WORD = "DELETE";

export interface DeleteTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** One template for a single delete, many for a bulk delete. */
  templates: Template[];
  isLoading?: boolean;
  onConfirm: (deleteFromMeta: boolean) => void;
}

/*
 * One dialog for both single and bulk deletion.
 *
 * Meta-side deletion is ticked ON by default: a Wapzio-only delete leaves the template
 * live on WhatsApp, so the next Sync re-imports it and the delete looks like it never
 * happened. Unticking gives the old local-only behaviour for anyone who wants it.
 *
 * Deleting more than one at a time additionally asks for the word DELETE — a mis-click on
 * a 40-template batch is not something a toast can undo.
 *
 * Mount it only while open (the caller does): the tick and the typed confirmation then
 * reset by unmounting, with no state-resetting effect.
 */
export const DeleteTemplateModal = ({
  isOpen,
  onClose,
  templates,
  isLoading = false,
  onConfirm,
}: DeleteTemplateModalProps) => {
  const [deleteFromMeta, setDeleteFromMeta] = useState(true);
  const [confirmText, setConfirmText] = useState("");

  const count = templates.length;
  const isBulk = count > 1;
  // A draft that was never submitted has no Meta copy, so the Meta option is pointless.
  const onMetaCount = templates.filter((t) => !!t.meta_template_id).length;
  const hasMetaCopies = onMetaCount > 0;

  const metaRequested = deleteFromMeta && hasMetaCopies;
  const needsTypedConfirm = isBulk && metaRequested;
  const confirmOk = !needsTypedConfirm || confirmText.trim().toUpperCase() === CONFIRM_WORD;

  const title = isBulk ? `Delete ${count} templates` : "Delete template";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isLoading && onClose()}>
      <DialogContent className="sm:max-w-lg! max-w-[calc(100%-2rem)] p-0! overflow-hidden dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color)">
        <DialogHeader className="p-6 pb-0">
          <div className="flex items-start gap-4">
            <div className="shrink-0 rounded-full bg-rose-100 dark:bg-rose-500/10 p-3">
              <Trash2 className="w-5 h-5 text-rose-600" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-xl font-bold text-slate-800 dark:text-gray-100 tracking-tight text-left">
                {title}
              </DialogTitle>
              <DialogDescription className="text-sm text-slate-500 dark:text-gray-400 text-left mt-1">
                {isBulk
                  ? `${count} templates selected${hasMetaCopies ? `, ${onMetaCount} of them live on WhatsApp (Meta).` : "."}`
                  : "This removes the template from Wapzio."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="px-6 space-y-4 max-h-[50dvh] overflow-y-auto custom-scrollbar">
          {!isBulk && templates[0] && (
            <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--page-body-bg) px-4 py-3">
              <p className="text-[13px] font-bold text-slate-700 dark:text-gray-200 uppercase tracking-tight break-all">
                {templates[0].template_name}
              </p>
              <p className="text-[11px] text-slate-400 dark:text-gray-500 mt-0.5">
                {templates[0].language} · {templates[0].category} · {templates[0].status?.toUpperCase()}
              </p>
            </div>
          )}

          {isBulk && (
            <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--page-body-bg) px-4 py-3 max-h-40 overflow-y-auto custom-scrollbar space-y-1">
              {templates.map((t) => (
                <p
                  key={t._id}
                  className="text-[12px] font-semibold text-slate-600 dark:text-gray-300 uppercase tracking-tight break-all"
                >
                  {t.template_name}
                  <span className="ml-2 font-normal lowercase text-slate-400 dark:text-gray-500">
                    {t.language}
                  </span>
                </p>
              ))}
            </div>
          )}

          {hasMetaCopies && (
            <label className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-(--card-border-color) px-4 py-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-primary/5 transition-colors">
              <Checkbox
                checked={deleteFromMeta}
                onCheckedChange={(v) => setDeleteFromMeta(v === true)}
                disabled={isLoading}
                className="w-4.5 h-4.5 mt-0.5"
              />
              <span className="text-sm">
                <span className="font-bold text-slate-700 dark:text-gray-200 block">
                  Also delete from WhatsApp (Meta)
                </span>
                <span className="text-[12px] text-slate-500 dark:text-gray-400">
                  Leave this off and the template stays on your WhatsApp account — Sync will
                  bring it back into Wapzio.
                </span>
              </span>
            </label>
          )}

          {metaRequested && (
            <div className="rounded-lg border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 flex gap-3">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-[12px] text-rose-700 dark:text-rose-300 space-y-1">
                <p className="font-bold">This cannot be undone.</p>
                <p>
                  The template is destroyed on WhatsApp and would have to go through Meta
                  approval again to come back.
                </p>
                <p>
                  Meta also reserves the name for <span className="font-bold">30 days</span>
                  {" "}— you cannot create a new template with the same name until then. Use a
                  different name (e.g. <span className="font-mono">_v2</span>) if you need one now.
                </p>
              </div>
            </div>
          )}

          {!hasMetaCopies && (
            <p className="text-[12px] text-slate-500 dark:text-gray-400">
              {isBulk ? "None of these templates" : "This template"} exist{isBulk ? "" : "s"} on
              Meta yet, so only the Wapzio copy is removed.
            </p>
          )}

          {needsTypedConfirm && (
            <div className="space-y-1.5">
              <p className="text-[12px] font-semibold text-slate-600 dark:text-gray-300">
                Type <span className="font-mono font-bold">{CONFIRM_WORD}</span> to confirm
              </p>
              <Input
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder={CONFIRM_WORD}
                disabled={isLoading}
                autoComplete="off"
                className="h-10 bg-slate-50 dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) focus:border-rose-400 rounded-lg text-sm"
              />
            </div>
          )}
        </div>

        <div className="sm:p-6 p-4 mt-2 border-t border-slate-100 dark:border-(--card-border-color) flex flex-wrap items-center justify-end gap-3 bg-slate-50/50 dark:bg-transparent">
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={isLoading}
            className="h-10 px-6 bg-slate-200 dark:bg-(--page-body-bg) font-bold text-slate-500"
          >
            Cancel
          </Button>
          <Button
            onClick={() => onConfirm(metaRequested)}
            disabled={isLoading || !confirmOk || count === 0}
            className="h-10 px-6 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg shadow-sm disabled:opacity-50"
          >
            {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {metaRequested ? "Delete from Wapzio & Meta" : "Delete from Wapzio only"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
