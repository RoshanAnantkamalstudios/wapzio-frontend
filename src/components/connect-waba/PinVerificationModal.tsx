/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { useRegisterPhoneNumberMutation } from "@/src/redux/api/whatsappApi";
import { KeyRound } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface PinVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  phoneId: string;
  onSuccess?: () => void;
}

const PinVerificationModal = ({ isOpen, onClose, phoneId, onSuccess }: PinVerificationModalProps) => {
  const { t } = useTranslation();
  const [pin, setPin] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [registerPhoneNumber, { isLoading }] = useRegisterPhoneNumberMutation();

  const handleSubmit = async () => {
    if (!/^\d{6}$/.test(pin)) {
      setErrorMessage(t("pin_must_be_6_digits"));
      return;
    }
    try {
      setErrorMessage(null);
      await registerPhoneNumber({ phoneNumberId: phoneId, pin }).unwrap();
      toast.success(t("phone_registered_success"));
      setPin("");
      onSuccess?.();
      onClose();
    } catch (error: any) {
      const message = error?.data?.error || t("phone_registration_failed");
      setErrorMessage(message);
    }
  };

  const handleClose = () => {
    setPin("");
    setErrorMessage(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md! max-w-[calc(100%-2rem)]! gap-0! p-0! border-none bg-white dark:bg-(--card-color) rounded-2xl">
        <DialogHeader className="sm:p-6 p-4 pb-0!">
          <DialogTitle className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <KeyRound className="text-primary" size={24} />
            {t("two_step_pin_required")}
          </DialogTitle>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t("two_step_pin_desc")}</p>
        </DialogHeader>

        <div className="sm:p-6 p-4 space-y-3">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            placeholder="••••••"
            className="w-full h-12 text-center text-2xl tracking-[0.5em] font-bold rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--dark-sidebar) text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          {errorMessage && <p className="text-xs text-red-500 font-medium">{errorMessage}</p>}
        </div>

        <div className="bg-slate-50 dark:bg-(--card-color) p-4 flex justify-end gap-3 border-t border-slate-100 dark:border-(--card-border-color)">
          <Button
            variant="outline"
            onClick={handleClose}
            className="px-4 py-2 text-sm font-bold"
            disabled={isLoading}
          >
            {t("cancel")}
          </Button>
          <Button
            onClick={handleSubmit}
            className="px-4 py-2 text-sm font-bold dark:text-amber-50"
            disabled={isLoading || pin.length !== 6}
          >
            {isLoading ? t("verifying") : t("verify_pin")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PinVerificationModal;
