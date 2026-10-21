"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Button } from "@/src/elements/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { ROUTES } from "@/src/constants/route";
import { useAiReady } from "@/src/hooks/useAiReady";
import { useAiDisclosureGate } from "@/src/components/legal/AiDisclosureGate";
import { KeyRound, Sparkles } from "lucide-react";

/**
 * The one Build with AI button, used by every screen that offers one.
 *
 * It sits *beside* the screen's normal action and never replaces it. The manual
 * way of doing the job stays exactly where it was and keeps working whether or
 * not an AI key is configured — AI here is a shortcut for people who want one,
 * not a new requirement.
 *
 * The button is always visible, including on accounts with no AI key. Hiding it
 * would mean a client never learns the shortcut exists; instead, pressing it
 * without a key explains in one line where the key goes and offers to open AI
 * settings. Nothing is blocked either way.
 *
 * Every press also goes through the AI disclosure gate, once per session, which
 * is what records that the client was told their prompt reaches a third-party
 * model provider and that anything generated is a draft they are responsible
 * for checking. Putting it here rather than in each caller is the point: a new
 * Build with AI entry point cannot be added without the gate coming with it.
 */

interface BuildWithAiButtonProps {
  /** Opens the feature's own brief dialog. Only called when AI is ready. */
  onClick: () => void;
  /** Shown in the "no key yet" dialog, e.g. "plan a whole campaign". */
  what?: string;
  /**
   * Which screen asked, recorded on the disclosure acceptance, e.g.
   * "campaigns:build_with_ai". Matches the existing bot_flow:build_with_ai key.
   */
  purpose: string;
  label?: string;
  className?: string;
  disabled?: boolean;
  /** "outline" keeps the manual primary action visually first. */
  variant?: "outline" | "default";
}

export const BuildWithAiButton: React.FC<BuildWithAiButtonProps> = ({
  onClick,
  what,
  purpose,
  label,
  className,
  disabled,
  variant = "outline",
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { ready, hasModel, isLoading } = useAiReady();
  const aiConsent = useAiDisclosureGate();
  const [setupOpen, setSetupOpen] = useState(false);

  const text = label || t("build_with_ai", "Build with AI");

  return (
    <>
      {aiConsent.modal}

      <Button
        type="button"
        variant={variant}
        disabled={disabled || isLoading}
        onClick={() =>
          ready ? aiConsent.requireAcknowledgement(onClick, purpose) : setSetupOpen(true)
        }
        className={
          className ||
          "h-11 px-4 gap-2 rounded-lg font-bold border-primary/40 text-primary hover:bg-primary/10 hover:text-primary disabled:opacity-50"
        }
      >
        <Sparkles size={16} />
        <span className="text-sm">{text}</span>
      </Button>

      <Dialog open={setupOpen} onOpenChange={setSetupOpen}>
        <DialogContent className="sm:max-w-md max-w-[calc(100%-2rem)] dark:bg-(--card-color) border-none shadow rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <KeyRound size={18} className="text-primary" />
              {t("ai_setup_needed_title", "Add your AI key to use this")}
            </DialogTitle>
            <DialogDescription className="text-slate-500 font-medium pt-1">
              {t(
                "ai_setup_needed_body",
                "Build with AI runs on your own AI account, so the usage and the cost stay yours. Choose a model and paste its key under AI settings once, and this button starts working everywhere.",
              )}
            </DialogDescription>
          </DialogHeader>

          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium bg-slate-50 dark:bg-(--page-body-bg) rounded-lg p-3">
            {t(
              "ai_setup_needed_manual",
              "You do not need it: {{what}} by hand exactly as before — nothing is locked behind AI.",
              { what: what || t("ai_setup_needed_manual_default", "you can still do this") },
            )}
          </p>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setSetupOpen(false)} className="h-11 font-semibold">
              {t("ai_setup_needed_later", "Not now")}
            </Button>
            <Button onClick={() => router.push(ROUTES.AIConfig)} className="h-11 font-bold">
              {hasModel
                ? t("ai_setup_needed_add_key", "Add the key")
                : t("ai_setup_needed_open", "Open AI settings")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BuildWithAiButton;
