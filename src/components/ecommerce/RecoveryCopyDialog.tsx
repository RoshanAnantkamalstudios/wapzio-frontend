"use client";

/**
 * Writes the copy for the whole cart-recovery cadence in one pass.
 *
 * Cart recovery is switched off on nearly every store that has it, and the
 * blocker is always the same shape: each step needs its own approved Meta
 * template, so before the feature does anything a merchant has to write three
 * marketing templates, get three approved, and come back. Most never come back,
 * and the steps sit there enabled with no template, sending nothing.
 *
 * This drafts all three bodies against the real cart variables and the URL
 * button that carries the shopper back to their own cart, then hands each one to
 * the template builder — the same handover Build with AI already uses. It
 * creates nothing and submits nothing: the merchant edits the draft and sends it
 * to Meta themselves. Writing the steps by hand is untouched.
 */

import { ROUTES } from "@/src/constants/route";
import { TEMPLATE_AI_DRAFT_STORAGE_KEY } from "@/src/data/AiTemplates";
import { AI_CAMPAIGN_TONES } from "@/src/data/campaign";
import { Button } from "@/src/elements/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { useAppSelector } from "@/src/redux/hooks";
import { useSuggestRecoveryCopyMutation } from "@/src/redux/api/cartRecoveryApi";
import type { RecoveryCopyDraft } from "@/src/types/ecommerce";
import { AlertTriangle, ExternalLink, Loader2, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface RecoveryCopyDialogProps {
  open: boolean;
  onClose: () => void;
  storeId: string;
}

/** 20 → "20 minutes in", 1440 → "1 day in" */
const whenLabel = (minutes: number) => {
  if (minutes < 60) return `${minutes} minutes in`;
  if (minutes < 1440) return `${Math.round(minutes / 60)} hours in`;
  const days = Math.round(minutes / 1440);
  return days === 1 ? "1 day in" : `${days} days in`;
};

const RecoveryCopyDialog: React.FC<RecoveryCopyDialogProps> = ({ open, onClose, storeId }) => {
  const router = useRouter();
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const wabaId = selectedWorkspace?.waba_id || "";

  const [tone, setTone] = useState("friendly");
  const [notes, setNotes] = useState("");
  const [drafts, setDrafts] = useState<RecoveryCopyDraft[]>([]);
  const [error, setError] = useState("");

  const [suggestCopy, { isLoading }] = useSuggestRecoveryCopyMutation();

  const draft = async () => {
    setError("");
    try {
      const result = await suggestCopy({ storeId, tone, notes: notes.trim() || undefined }).unwrap();
      if (!result?.data?.drafts?.length) throw new Error();
      setDrafts(result.data.drafts);
    } catch (err) {
      const payload = (err as { data?: { message?: string; error?: string; code?: string } })?.data;
      setError(
        payload?.code === "NO_AI_MODEL"
          ? payload?.error || "Choose an AI model and add its key under AI settings first."
          : payload?.message || "Could not draft the copy. Try again, or write the step yourself.",
      );
    }
  };

  /**
   * Hands one draft to the template builder: sessionStorage plus a flag on the
   * URL, read once and cleared, the same handover the campaign planner uses.
   */
  const openInBuilder = (item: RecoveryCopyDraft) => {
    if (!wabaId) {
      setError("Connect a WhatsApp number first — templates belong to a WhatsApp Business account.");
      return;
    }
    try {
      sessionStorage.setItem(
        TEMPLATE_AI_DRAFT_STORAGE_KEY,
        JSON.stringify({
          template_name: item.template_name,
          category: item.category,
          language: item.language,
          message_body: item.body,
          variables_example: item.variables_example,
        }),
      );
    } catch {
      // Storage off: still open the builder. An empty form beats a dead button,
      // and the draft is still on screen behind this dialog.
    }
    router.push(`${ROUTES.MessageTemplates}/${wabaId}/create?platform=whatsapp&ai_draft=1`);
  };

  const close = () => {
    setDrafts([]);
    setError("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="sm:max-w-170 bg-white dark:bg-(--card-color) max-h-[calc(100dvh-2rem)] flex flex-col gap-0 p-0! overflow-hidden">
        <DialogHeader className="sm:p-6 p-4 shrink-0 text-left rtl:text-right">
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            <Sparkles size={18} className="text-primary" />
            Write the reminder copy
          </DialogTitle>
          <DialogDescription className="text-slate-500 dark:text-gray-500">
            One draft per switched-on reminder, using the cart details this store already sends.
            Nothing is submitted to Meta — you edit each draft and submit it yourself.
          </DialogDescription>
        </DialogHeader>

        <div className="sm:px-6 px-4 pb-4 flex-1 overflow-y-auto custom-scrollbar space-y-4">
          {drafts.length === 0 ? (
            <>
              <div className="space-y-1.5">
                <Label className="text-xs">Tone</Label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AI_CAMPAIGN_TONES.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">
                  Anything specific? <span className="text-slate-400 font-normal">(optional)</span>
                </Label>
                <Input
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  maxLength={500}
                  placeholder="Free shipping over ₹999, no refunds on sale items…"
                />
              </div>
            </>
          ) : (
            <div className="space-y-3">
              {drafts.map((item) => (
                <div
                  key={item.step}
                  className="p-4 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--page-body-bg) space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-500 dark:text-gray-400">
                      Reminder {item.step} · {whenLabel(item.delay_minutes)}
                      {item.discount_code ? ` · code ${item.discount_code}` : ""}
                    </span>
                    <Button
                      onClick={() => openInBuilder(item)}
                      className="h-7 px-2.5 text-xs font-semibold gap-1.5 bg-primary hover:bg-primary text-white rounded-md cursor-pointer"
                    >
                      Create this template <ExternalLink size={12} />
                    </Button>
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere]">
                    {item.body}
                  </p>

                  <div className="text-[11px] text-slate-500 dark:text-gray-500 space-y-1">
                    <div>
                      <span className="font-semibold">Button:</span> {item.button.text} → back to their cart
                    </div>
                    {item.variables.length > 0 && (
                      <div className="[overflow-wrap:anywhere]">
                        <span className="font-semibold">Filled per shopper:</span>{" "}
                        {item.variables.join(", ")}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <p className="text-[11px] text-slate-500 dark:text-gray-500">
                Create each template, wait for Meta to approve it, then come back and pick it on
                the matching reminder.
              </p>
            </div>
          )}

          {error ? (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-start gap-2">
              <AlertTriangle size={14} className="text-amber-600 mt-0.5 shrink-0" />
              <span className="text-xs font-medium text-amber-700 dark:text-amber-400 [overflow-wrap:anywhere]">
                {error}
              </span>
            </div>
          ) : null}
        </div>

        <div className="sm:px-6 px-4 py-4 border-t border-slate-100 dark:border-(--card-border-color) flex justify-end gap-2 shrink-0">
          <Button
            onClick={close}
            className="h-9 px-4 text-sm font-semibold text-slate-500 dark:text-gray-400 bg-transparent hover:bg-slate-100 dark:hover:bg-(--table-hover) border border-slate-200 dark:border-(--card-border-color) rounded-lg cursor-pointer"
          >
            Close
          </Button>
          <Button
            onClick={draft}
            disabled={isLoading}
            className="h-9 px-4 text-sm font-semibold bg-primary hover:bg-primary text-white rounded-lg gap-2 cursor-pointer disabled:opacity-60"
          >
            {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {isLoading ? "Writing…" : drafts.length ? "Write them again" : "Write the copy"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RecoveryCopyDialog;
