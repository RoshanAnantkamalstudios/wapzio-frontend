"use client";

import ApplyWabaModal from "@/src/components/waba/ApplyWabaModal";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { useOnboardingSteps, type OnboardingStepKey } from "@/src/hooks/useOnboardingSteps";
import { cn } from "@/src/lib/utils";
import { CheckCircle2, CreditCard, Facebook, Lock, MessageSquare, PartyPopper, Phone, Rocket, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";

interface SetupStepperProps {
  /** "full" = dashboard card with all 4 steps; "compact" = one-line progress banner. */
  variant?: "full" | "compact";
  className?: string;
}

/**
 * The 4-step go-live stepper. State comes from useOnboardingSteps (real data, not local flags),
 * so it stays correct whichever way the user completed a step (dashboard, connection page, API).
 */
const SetupStepper = ({ variant = "full", className }: SetupStepperProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const [applyOpen, setApplyOpen] = useState(false);

  const { steps, activeStep, completedCount, totalSteps, progress, allDone, skipPlanStep } = useOnboardingSteps();

  const meta: Record<OnboardingStepKey, { title: string; desc: string; short: string; icon: React.ReactNode }> = {
    apply: {
      title: t("onb_step_apply", "Apply for WhatsApp Business API"),
      desc: t("onb_step_apply_desc", "Click Continue With Facebook to apply. A registered business & working website is required."),
      short: t("onb_step_apply_short", "Apply"),
      icon: <Rocket size={16} />,
    },
    connect: {
      title: t("onb_step_connect", "Connect your WhatsApp number"),
      desc: t("onb_step_connect_desc", "Verify and link the phone number for your business account."),
      short: t("onb_step_connect_short", "Connect"),
      icon: <Phone size={16} />,
    },
    message: {
      title: t("onb_step_send", "Send your first message"),
      desc: t("onb_step_send_desc", "Create a template, build a campaign and start engaging customers."),
      short: t("onb_step_send_short", "First message"),
      icon: <Send size={16} />,
    },
    plan: {
      title: t("onb_step_plan", "Choose your plan"),
      desc: t("onb_step_plan_desc", "Pick a package to keep everything unlocked after the trial, or continue on the free trial for now."),
      short: t("onb_step_plan_short", "Plan"),
      icon: <CreditCard size={16} />,
    },
  };

  const actions: Record<OnboardingStepKey, { label: string; onClick: () => void; facebook?: boolean }> = {
    apply: { label: t("continue_with_facebook", "Continue With Facebook"), onClick: () => setApplyOpen(true), facebook: true },
    // Connection page handles verify/link/PIN; the phone-numbers page is list-management only.
    connect: { label: t("onb_action_connect", "Connect number"), onClick: () => router.push(ROUTES.WABAConnection) },
    message: { label: t("onb_action_message", "Create campaign"), onClick: () => router.push(ROUTES.MessageCampaigns) },
    plan: { label: t("onb_action_plan", "View packages"), onClick: () => router.push(ROUTES.BillingPlans) },
  };

  // ---- compact banner (shown on the connected dashboard until everything is settled) ----
  if (variant === "compact") {
    if (allDone) return null;
    return (
      <>
        <div className={cn("rounded-2xl bg-white dark:bg-(--card-color) border border-slate-100 dark:border-(--card-border-color) shadow-sm p-4 flex flex-col sm:flex-row sm:items-center gap-4", className)}>
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                {t("onb_step_of", "Step {{n}} of {{total}}", { n: (activeStep?.index ?? 0) + 1, total: totalSteps })}
              </span>
              <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate">{activeStep ? meta[activeStep.key].title : ""}</h4>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-700/50 overflow-hidden">
              <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
          {activeStep && (
            <Button
              onClick={actions[activeStep.key].onClick}
              className={cn(
                "h-10 px-4 text-white font-bold text-xs rounded-lg active:scale-95 shrink-0",
                actions[activeStep.key].facebook ? "bg-[#1877F2]! hover:bg-[#166FE5]!" : "bg-primary hover:bg-primary/90"
              )}
            >
              {actions[activeStep.key].label}
            </Button>
          )}
        </div>
        <ApplyWabaModal open={applyOpen} onOpenChange={setApplyOpen} />
      </>
    );
  }

  // ---- full card ----
  return (
    <div className={cn("rounded-2xl bg-white dark:bg-(--card-color) border border-slate-100 dark:border-(--card-border-color) shadow-sm p-6", className)}>
      <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <MessageSquare size={18} className="text-primary" />
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">{t("onb_setup_title", "Setup your WhatsApp Business Account")}</h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t("onb_setup_subtitle_4", "4 steps to go live")}</p>
        </div>
        <div className="text-right rtl:text-left">
          <p className="text-sm font-black text-primary">{progress}%</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {t("onb_progress_count", "{{done}} of {{total}} completed", { done: completedCount, total: totalSteps })}
          </p>
        </div>
      </div>

      {/* progress rail */}
      <div className="flex items-center mb-6">
        {steps.map((step, i) => {
          const settled = step.state === "done" || step.state === "skipped";
          return (
            <div key={step.key} className={cn("flex items-center", i < steps.length - 1 && "flex-1")}>
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <div
                  className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all",
                    step.state === "done" && "bg-emerald-500 border-emerald-500 text-white",
                    step.state === "skipped" && "bg-slate-200 dark:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-500",
                    step.state === "active" && "bg-primary/10 border-primary text-primary animate-pulse",
                    step.state === "locked" && "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400"
                  )}
                >
                  {step.state === "done" ? <CheckCircle2 size={18} /> : step.state === "locked" ? <Lock size={14} /> : meta[step.key].icon}
                </div>
                <span className={cn("text-[10px] font-bold uppercase tracking-wide text-center", settled ? "text-slate-500 dark:text-slate-400" : step.state === "active" ? "text-primary" : "text-slate-400")}>
                  {meta[step.key].short}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className="flex-1 h-0.5 mx-2 -mt-5 rounded-full bg-slate-100 dark:bg-slate-700/50 overflow-hidden">
                  <div className={cn("h-full rounded-full transition-all duration-500", settled ? "w-full bg-emerald-500" : "w-0")} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {allDone && (
        <div className="mb-4 flex items-center gap-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
          <PartyPopper size={18} className="text-emerald-600 shrink-0" />
          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{t("onb_all_done", "You're live! Every setup step is complete.")}</p>
        </div>
      )}

      {/* step cards */}
      <div className="space-y-3">
        {steps.map((step) => {
          const isActive = step.state === "active";
          const isDone = step.state === "done";
          const isSkipped = step.state === "skipped";
          return (
            <div
              key={step.key}
              className={cn(
                "flex items-start gap-3 p-4 rounded-xl border transition-all",
                isActive && "border-primary/30 bg-primary/5",
                isDone && "border-emerald-200 dark:border-emerald-500/20 bg-emerald-50/60 dark:bg-emerald-500/5",
                (step.state === "locked" || isSkipped) && "border-slate-100 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--page-body-bg)/40"
              )}
            >
              <div className="mt-0.5 shrink-0">
                {isDone ? (
                  <CheckCircle2 size={20} className="text-emerald-500" />
                ) : isActive ? (
                  <span className="w-5 h-5 rounded-full border-2 border-primary flex items-center justify-center text-[10px] font-black text-primary">{step.index + 1}</span>
                ) : (
                  <Lock size={18} className="text-slate-300 dark:text-slate-600" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={cn(
                      "text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full",
                      isActive && "bg-primary/10 text-primary",
                      isDone && "bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600",
                      (step.state === "locked" || isSkipped) && "bg-slate-100 dark:bg-slate-700/50 text-slate-400"
                    )}
                  >
                    {isDone ? t("onb_done", "Done") : isActive ? t("onb_start", "Start") : isSkipped ? t("onb_skipped", "Skipped") : t("onb_locked", "Locked")}
                  </span>
                  <h4 className={cn("text-sm font-bold", isActive || isDone ? "text-slate-800 dark:text-white" : "text-slate-400 dark:text-slate-500")}>{meta[step.key].title}</h4>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{meta[step.key].desc}</p>
                {isActive && (
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <Button
                      onClick={actions[step.key].onClick}
                      className={cn(
                        "h-10 px-4 text-white font-bold text-xs rounded-lg active:scale-95",
                        actions[step.key].facebook ? "bg-[#1877F2]! hover:bg-[#166FE5]!" : "bg-primary hover:bg-primary/90"
                      )}
                    >
                      {actions[step.key].facebook && <Facebook size={14} className="mr-2" />}
                      {actions[step.key].label}
                    </Button>
                    {step.key === "plan" && (
                      <Button variant="outline" onClick={skipPlanStep} className="h-10 px-4 font-bold text-xs rounded-lg">
                        {t("onb_action_skip_plan", "Continue on free trial")}
                      </Button>
                    )}
                    {step.key === "apply" && (
                      <Button variant="outline" onClick={() => router.push(`${ROUTES.WABAConnection}?tab=manual`)} className="h-10 px-4 font-bold text-xs rounded-lg">
                        {t("apply_waba_migrate", "Migrate from another vendor")}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ApplyWabaModal open={applyOpen} onOpenChange={setApplyOpen} />
    </div>
  );
};

export default SetupStepper;
