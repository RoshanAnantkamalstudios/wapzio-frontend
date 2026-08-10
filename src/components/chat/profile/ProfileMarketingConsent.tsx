"use client";

import { Button } from "@/src/elements/ui/button";
import { useChatTheme } from "@/src/hooks/useChatTheme";
import {
  useGetContactsByIdQuery,
  useUpdateContactConsentMutation,
} from "@/src/redux/api/contactApi";
import { ShieldCheck, ShieldOff, ShieldQuestion } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

type ConsentStatus = "unknown" | "opted_in" | "opted_out";

interface ProfileMarketingConsentProps {
  contactId?: string;
}

/**
 * Lets an agent correct a marketing consent answer from inside the conversation.
 * Exists because a customer who taps "No" by mistake could otherwise only recover by
 * typing START themselves — an agent on the phone with them had no way to fix it.
 */
const ProfileMarketingConsent = ({ contactId }: ProfileMarketingConsentProps) => {
  const { t } = useTranslation();
  const { isCustom } = useChatTheme();

  const { data: contactResponse, isLoading } = useGetContactsByIdQuery(contactId, {
    skip: !contactId,
  });
  const [updateConsent, { isLoading: isSaving }] = useUpdateContactConsentMutation();

  const contact = contactResponse?.data;
  const status: ConsentStatus = contact?.marketing_optin_status || "unknown";
  // A Meta-level opt-out ("Stop promotions" inside WhatsApp) cannot be lifted from here.
  const metaBlocked = contact?.meta_marketing_optout === true;

  const handleChange = async (next: ConsentStatus) => {
    if (!contactId || next === status) return;
    try {
      const result = await updateConsent({
        id: contactId,
        marketing_optin_status: next,
      }).unwrap();
      toast.success(result?.message || "Marketing consent updated");
    } catch (error: unknown) {
      const message =
        (error as { data?: { message?: string } })?.data?.message ||
        "Failed to update marketing consent";
      toast.error(message);
    }
  };

  if (!contactId) return null;

  const statusMeta: Record<
    ConsentStatus,
    { label: string; icon: typeof ShieldCheck; className: string }
  > = {
    opted_in: {
      label: t("consent_opted_in", { defaultValue: "Opted in" }),
      icon: ShieldCheck,
      className: "text-emerald-600 dark:text-emerald-400",
    },
    opted_out: {
      label: t("consent_opted_out", { defaultValue: "Opted out" }),
      icon: ShieldOff,
      className: "text-red-600 dark:text-red-400",
    },
    unknown: {
      label: t("consent_not_asked", { defaultValue: "Not answered yet" }),
      icon: ShieldQuestion,
      className: "text-slate-500 dark:text-gray-400",
    },
  };

  const current = statusMeta[status];
  const StatusIcon = current.icon;

  return (
    <div
      className="dark:border-none dark:bg-(--table-hover)! border-b border-gray-100 dark:border-(--card-border-color) p-5 space-y-4 mb-0"
      style={
        isCustom
          ? {
              backgroundColor:
                "color-mix(in srgb, var(--chat-theme-color), transparent 95%)",
            }
          : {}
      }
    >
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white font-semibold">
          <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-(--card-color)">
            <StatusIcon className={`w-4 h-4 ${current.className}`} />
          </div>
          <span className="text-sm">
            {t("marketing_consent", { defaultValue: "Marketing Consent" })}
          </span>
        </div>
        <span className={`text-xs font-semibold ${current.className}`}>
          {isLoading ? "…" : current.label}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant={status === "opted_in" ? "default" : "outline"}
          disabled={isSaving || isLoading}
          onClick={() => handleChange("opted_in")}
          className="flex-1 h-9 text-xs font-semibold"
        >
          {t("opt_in", { defaultValue: "Opt in" })}
        </Button>
        <Button
          type="button"
          variant={status === "opted_out" ? "destructive" : "outline"}
          disabled={isSaving || isLoading}
          onClick={() => handleChange("opted_out")}
          className="flex-1 h-9 text-xs font-semibold"
        >
          {t("opt_out", { defaultValue: "Opt out" })}
        </Button>
      </div>

      {metaBlocked && (
        <p className="text-xs text-amber-600 dark:text-amber-400 leading-relaxed">
          {t("consent_meta_blocked", {
            defaultValue:
              "This contact also turned off promotions inside WhatsApp. Marketing messages stay blocked until they turn it back on from the WhatsApp app — it cannot be changed from here.",
          })}
        </p>
      )}

      <p className="text-xs text-slate-500 dark:text-gray-400 leading-relaxed">
        {t("consent_help", {
          defaultValue:
            "Only affects marketing campaigns. Order updates and OTP messages are always delivered.",
        })}
      </p>
    </div>
  );
};

export default ProfileMarketingConsent;
