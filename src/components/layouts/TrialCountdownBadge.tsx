"use client";

import { ROUTES } from "@/src/constants";
import { useTrialStatus } from "@/src/hooks/useTrialStatus";
import { cn } from "@/src/lib/utils";
import { Clock, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";

/**
 * Header trial countdown — live time left on the 7-day free trial.
 * Hidden for paid plans and before the trial is activated (nothing to count down);
 * turns into an "expired → upgrade" pill once the trial runs out. Click goes to plans.
 */
const TrialCountdownBadge = () => {
  const { t } = useTranslation();
  const router = useRouter();

  const { hasPaid, isTrialActive, isTrialExpired, daysLeft, hoursLeft, minutesLeft, secondsLeft, formattedTimeLeft } = useTrialStatus();

  if (hasPaid || (!isTrialActive && !isTrialExpired)) return null;

  // Full string on desktop, trimmed to the two biggest units on small screens.
  const shortTimeLeft = daysLeft > 0 ? `${daysLeft}d ${hoursLeft}h` : hoursLeft > 0 ? `${hoursLeft}h ${minutesLeft}m` : `${minutesLeft}m ${secondsLeft}s`;
  // Last day of the trial is worth shouting about.
  const isUrgent = isTrialActive && daysLeft < 1;

  const goToPlans = () => router.push(ROUTES.BillingPlans);

  return (
    <button
      onClick={goToPlans}
      title={isTrialExpired ? t("trial_expired_upgrade", "Trial expired — upgrade your plan") : t("trial_time_left_title", "Free trial time left — click to view plans")}
      className={cn(
        "flex items-center gap-1.5 h-9 sm:h-10 px-2 sm:px-3 rounded-lg border shadow-sm cursor-pointer transition-all active:scale-95 shrink-0",
        isTrialExpired
          ? "bg-red-50 border-red-200 text-red-600 hover:bg-red-100 dark:bg-red-500/10 dark:border-red-500/30 dark:text-red-300"
          : isUrgent
          ? "bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-300"
          : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-300"
      )}
    >
      {isTrialExpired ? <Lock size={15} className="shrink-0" /> : <Clock size={15} className={cn("shrink-0", isUrgent && "animate-pulse")} />}
      {isTrialExpired ? (
        <span className="text-[11px] sm:text-xs font-bold whitespace-nowrap">{t("trial_expired_short", "Trial Expired")}</span>
      ) : (
        <>
          <span className="hidden lg:inline text-[10px] font-black uppercase tracking-wider opacity-70">{t("trial_label", "Trial")}</span>
          {/* Tabular numerals stop the countdown from shifting the header every second. */}
          <span className="hidden md:inline text-xs font-bold font-mono tabular-nums whitespace-nowrap">{formattedTimeLeft}</span>
          <span className="md:hidden text-[11px] font-bold font-mono tabular-nums whitespace-nowrap">{shortTimeLeft}</span>
        </>
      )}
    </button>
  );
};

export default TrialCountdownBadge;
