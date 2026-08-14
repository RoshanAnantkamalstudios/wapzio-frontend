"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Check, Copy, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface TwoStepPinModalProps {
  pin: string | null;
  phoneNumber?: string | null;
  onClose: () => void;
}

/**
 * One-time reveal of the two-step verification PIN that Cloud API registration just
 * set on the tenant's number. The backend generates it, sets it on Meta and stores it
 * encrypted — it is returned in the signup response and NEVER again, so this dialog is
 * the only chance the tenant has to record it. Losing it blocks a future move to
 * another provider, hence the forced acknowledgement instead of a dismissable toast.
 */
const TwoStepPinModal = ({ pin, phoneNumber, onClose }: TwoStepPinModalProps) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);

  const handleCopy = async () => {
    if (!pin) return;
    try {
      await navigator.clipboard.writeText(pin);
      setCopied(true);
      toast.success(t("copied", "Copied"));
    } catch {
      // Clipboard is blocked on insecure origins and some in-app browsers; the PIN is
      // on screen anyway, so this must not look like a failure to record it.
      toast.info(t("two_step_pin_copy_manual", "Copy the PIN manually — clipboard is blocked in this browser."));
      setCopied(true);
    }
  };

  const handleClose = () => {
    setCopied(false);
    setAcknowledged(false);
    onClose();
  };

  return (
    <Dialog open={!!pin} onOpenChange={(open) => !open && acknowledged && handleClose()}>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-md! max-w-[calc(100%-2rem)]! gap-0! p-0! border-none bg-white dark:bg-(--card-color) rounded-2xl"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader className="sm:p-6 p-4 pb-0!">
          <DialogTitle className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <ShieldCheck className="text-emerald-600" size={24} />
            {t("two_step_pin_saved_title", "Save your two-step verification PIN")}
          </DialogTitle>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t(
              "two_step_pin_saved_desc",
              "This PIN is now set on your WhatsApp number. Store it somewhere safe — it is shown only once and is required if you ever move this number to another provider."
            )}
            {phoneNumber ? ` (${phoneNumber})` : ""}
          </p>
        </DialogHeader>

        <div className="sm:p-6 p-4 space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-4">
            <span className="font-mono text-3xl font-bold tracking-[0.3em] text-slate-800 dark:text-white select-all">
              {pin}
            </span>
            <Button variant="outline" onClick={handleCopy} className="shrink-0" type="button">
              {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
              <span className="ml-2 text-xs font-bold">{copied ? t("copied", "Copied") : t("copy", "Copy")}</span>
            </Button>
          </div>

          <label className="flex items-start gap-2 text-sm text-slate-700 dark:text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-1 accent-[var(--primary)]"
            />
            <span>{t("two_step_pin_ack", "I have saved this PIN somewhere safe.")}</span>
          </label>
        </div>

        <div className="bg-slate-50 dark:bg-(--card-color) p-4 flex justify-end border-t border-slate-100 dark:border-(--card-border-color)">
          <Button onClick={handleClose} disabled={!acknowledged} className="px-4 py-2 text-sm font-bold">
            {t("done", "Done")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TwoStepPinModal;
