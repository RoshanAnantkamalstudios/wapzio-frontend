"use client";

import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { useWabaConnection } from "@/src/hooks/useWabaConnection";
import { useRecheckTokenHealthMutation } from "@/src/redux/api/whatsappApi";
import { AlertTriangle, ExternalLink, OctagonAlert, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface SendingBlockedBannerProps {
  className?: string;
}

/**
 * Tells the workspace, in one place, that Meta will not send from its number
 * and what to do about it.
 *
 * Shown on the chat, the dashboard and the Facebook leads page whenever the
 * token-health poll reports a number whose display name Meta has not approved.
 * Red when sending is refused outright (Meta-provided "+1 555" numbers, error
 * 131037); amber when an own number merely shows the phone number instead of
 * the business name. Renders nothing when every number is fine.
 */
const SendingBlockedBanner: React.FC<SendingBlockedBannerProps> = ({ className = "" }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { blockedNumbers, warningNumbers } = useWabaConnection();
  const [recheck, { isLoading: isRechecking }] = useRecheckTokenHealthMutation();

  const blocked = blockedNumbers.length > 0;
  const numbers = blocked ? blockedNumbers : warningNumbers;
  if (numbers.length === 0) return null;

  const tone = blocked
    ? {
        wrap: "border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10",
        icon: "text-red-600 dark:text-red-400",
        title: "text-red-700 dark:text-red-300",
        body: "text-red-700/90 dark:text-red-300/90",
        button: "border-red-300 dark:border-red-500/40 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-500/20",
      }
    : {
        wrap: "border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10",
        icon: "text-amber-600 dark:text-amber-400",
        title: "text-amber-800 dark:text-amber-300",
        body: "text-amber-800/90 dark:text-amber-300/90",
        button: "border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-500/20",
      };

  const title = blocked
    ? t("sending_blocked_title", "WhatsApp is refusing every message from your number")
    : t("sending_warning_title", "Your WhatsApp display name is not approved yet");

  const intro = blocked
    ? t(
        "sending_blocked_intro",
        "Meta has not approved a display name for the number below, so chat replies, templates and automations from it all fail with error 131037. Nothing in Wapzio can override this; it is fixed in Meta."
      )
    : t(
        "sending_warning_intro",
        "Messages still go out, but customers see the phone number instead of your business name until Meta approves a display name."
      );

  const handleRecheck = async () => {
    try {
      await recheck().unwrap();
      toast.success(t("sending_recheck_done", "Checked with Meta. This notice updates when the display name is approved."));
    } catch {
      toast.error(t("sending_recheck_failed", "Could not reach Meta right now. Try again in a minute."));
    }
  };

  return (
    <div className={`rounded-lg border px-4 py-3.5 sm:px-5 ${tone.wrap} ${className}`} role="alert">
      <div className="flex gap-3">
        <div className={`mt-0.5 shrink-0 ${tone.icon}`}>{blocked ? <OctagonAlert size={20} /> : <AlertTriangle size={20} />}</div>

        <div className="min-w-0 flex-1 space-y-2.5">
          <div>
            <p className={`text-sm font-bold ${tone.title}`}>{title}</p>
            <p className={`mt-0.5 text-xs leading-relaxed ${tone.body}`}>{intro}</p>
          </div>

          <ul className="space-y-1">
            {numbers.map((n) => (
              <li key={n.id} className={`text-xs ${tone.body}`}>
                <span className="font-semibold">{n.display_phone_number}</span>
                {n.verified_name ? <span className="opacity-80"> · {n.verified_name}</span> : null}
                <span className="opacity-80">
                  {" "}
                  · {t("display_name_label", "Display name")}: {n.display_name_label || n.display_name_status || t("unknown", "Unknown")}
                </span>
              </li>
            ))}
          </ul>

          <ol className={`list-decimal space-y-0.5 ps-4 text-xs leading-relaxed ${tone.body}`}>
            <li>{t("sending_fix_step_1", "Open Meta Business Suite for this business, then WhatsApp Manager, Account tools, Phone numbers.")}</li>
            <li>{t("sending_fix_step_2", "Select the number, edit the display name, enter the business name exactly as it appears publicly, and submit it for review.")}</li>
            <li>
              {blocked
                ? t("sending_fix_step_3_blocked", "When Meta shows it as approved, click Check again here. Sending starts immediately. Adding your own business number to the account is the faster route if the review takes long.")
                : t("sending_fix_step_3_warning", "When Meta shows it as approved, click Check again here.")}
            </li>
          </ol>

          <div className="flex flex-wrap gap-2 pt-0.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={`h-9 gap-2 rounded-lg bg-transparent font-semibold ${tone.button}`}
              onClick={() => router.push(ROUTES.WABAPhoneNumbers)}
            >
              <ExternalLink size={14} /> {t("open_whatsapp_numbers", "Open WhatsApp numbers")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={`h-9 gap-2 rounded-lg bg-transparent font-semibold ${tone.button}`}
              onClick={handleRecheck}
              disabled={isRechecking}
            >
              <RefreshCw size={14} className={isRechecking ? "animate-spin" : ""} /> {t("check_again", "Check again")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SendingBlockedBanner;
