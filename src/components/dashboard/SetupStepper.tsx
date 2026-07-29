"use client";

import ApplyWabaModal from "@/src/components/waba/ApplyWabaModal";
import CompleteSetupModal from "@/src/components/waba/CompleteSetupModal";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { useOnboardingSteps, type OnboardingStepKey } from "@/src/hooks/useOnboardingSteps";
import { cn } from "@/src/lib/utils";
import { useCompleteOnboardingMutation } from "@/src/redux/api/authApi";
import { useAppSelector } from "@/src/redux/hooks";
import { BadgeCheck, CheckCircle2, Clock, CreditCard, Facebook, FileText, Lock, MessageSquare, PartyPopper, Rocket, Sparkles } from "lucide-react";
import BusinessVerificationGuide from "./BusinessVerificationGuide";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface SetupStepperProps {
  /** "full" = dashboard card with all 3 steps; "compact" = one-line progress banner. */
  variant?: "full" | "compact";
  className?: string;
}

/**
 * The 3-step go-live stepper. State comes from useOnboardingSteps (real data, not local flags),
 * so it stays correct whichever way the user completed a step (dashboard, connection page, API).
 */
const SetupStepper = ({ variant = "full", className }: SetupStepperProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const [applyOpen, setApplyOpen] = useState(false);
  const [setupModalOpen, setSetupModalOpen] = useState(false);

  // Step 3 Agreement Checkbox state (saved in localStorage for seamless persistence)
  const [agreedToTerms, setAgreedToTerms] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("wapzio_onboarding_terms_agreed") === "true";
    }
    return false;
  });

  const handleAgreeChange = (checked: boolean) => {
    setAgreedToTerms(checked);
    if (typeof window !== "undefined") {
      localStorage.setItem("wapzio_onboarding_terms_agreed", checked ? "true" : "false");
    }
  };

  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const [completeOnboarding, { isLoading: isStartingTrial }] = useCompleteOnboardingMutation();

  const { steps, activeStep, completedCount, totalSteps, progress, allDone, trialActivated, isTrialExpired, hasPaid, formattedTimeLeft } = useOnboardingSteps();

  // A used-up trial can't be restarted (backend only sets trial dates once) — only upgrading is left.
  const canStartTrial = !trialActivated && !hasPaid && !isTrialExpired;

  // Free trial can only start once the WABA is connected and agreement checkbox is accepted
  const handleStartTrial = async () => {
    if (!agreedToTerms) {
      toast.error("Please read and accept the Step 3 agreement checkbox first.");
      return;
    }
    if (!selectedWorkspace?.waba_id) {
      setSetupModalOpen(true);
      return;
    }
    try {
      await completeOnboarding().unwrap();
      toast.success("🎉 7-Day Free Trial Activated! All features are unlocked.");
    } catch (err) {
      const message = (err as { data?: { message?: string } })?.data?.message;
      toast.error(message || "Please complete all setup steps first to start your free trial.");
    }
  };

  const meta: Record<OnboardingStepKey, { title: string; desc: string; short: string; icon: React.ReactNode }> = {
    apply: {
      title: t("onb_step_apply", "Apply for WhatsApp Business API"),
      desc: t("onb_step_apply_desc", "Click Continue With Facebook to apply. A registered business & working website is required."),
      short: t("onb_step_apply_short", "Apply"),
      icon: <Rocket size={16} />,
    },
    verify: {
      title: t("onb_step_verify", "Business verification"),
      desc: t("onb_step_verify_desc", "Verify your business with Meta to lift messaging limits. Watch the video and follow the steps below."),
      short: t("onb_step_verify_short", "Verification"),
      icon: <BadgeCheck size={16} />,
    },
    plan: {
      title: t("onb_step_trial", "Step 3: Service Agreement & Plan Activation"),
      desc: t("onb_step_trial_desc", "Accept the platform agreement below to unlock your 7-day free trial or choose a subscription plan."),
      short: t("onb_step_plan_short", "Agreement & Plan"),
      icon: <CreditCard size={16} />,
    },
  };

  const actions: Record<OnboardingStepKey, { label: string; onClick: () => void; facebook?: boolean }> = {
    apply: { label: t("continue_with_facebook", "Continue With Facebook"), onClick: () => setApplyOpen(true), facebook: true },
    // Verification is done inside Meta Business Suite — the guide below the step drives it.
    verify: { label: t("onb_action_verify", "Start verification"), onClick: () => window.open("https://business.facebook.com/settings/security", "_blank", "noopener,noreferrer") },
    // Trial not started yet → the trial button is the primary action; otherwise send them to plans.
    plan: canStartTrial
      ? { label: isStartingTrial ? t("onb_action_trial_loading", "Activating Trial...") : t("onb_action_trial", "🚀 Start 7-Day Free Trial"), onClick: handleStartTrial }
      : {
          label: t("onb_action_plan", "💳 Buy Plan Now"),
          onClick: () => {
            if (!agreedToTerms) {
              toast.error("Please accept the Step 3 agreement checkbox to proceed to plans.");
              return;
            }
            router.push(ROUTES.BillingPlans);
          },
        },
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
              disabled={activeStep.key === "plan" && !agreedToTerms}
              className={cn(
                "h-10 px-4 text-white font-bold text-xs rounded-lg active:scale-95 shrink-0 transition-all",
                actions[activeStep.key].facebook ? "bg-[#1877F2]! hover:bg-[#166FE5]!" : "bg-primary hover:bg-primary/90",
                activeStep.key === "plan" && !agreedToTerms && "opacity-50 cursor-not-allowed"
              )}
            >
              {actions[activeStep.key].label}
            </Button>
          )}
        </div>
        <ApplyWabaModal open={applyOpen} onOpenChange={setApplyOpen} />
        <CompleteSetupModal open={setupModalOpen} onOpenChange={setSetupModalOpen} onContinueFacebook={() => setApplyOpen(true)} />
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
          <p className="text-xs text-slate-500 dark:text-slate-400">{t("onb_setup_subtitle_3", "3 steps to go live")}</p>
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
          const isPlanStep = step.key === "plan";
          const settled = step.state === "done" || step.state === "skipped";
          const isUnlocked = isPlanStep ? (agreedToTerms || step.state === "active" || settled) : (step.state === "active" || settled);

          return (
            <div key={step.key} className={cn("flex items-center", i < steps.length - 1 && "flex-1")}>
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <div
                  className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all",
                    step.state === "done" && "bg-emerald-500 border-emerald-500 text-white",
                    step.state === "skipped" && "bg-slate-200 dark:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-500",
                    isUnlocked && !settled && "bg-primary/10 border-primary text-primary animate-pulse",
                    !isUnlocked && "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400"
                  )}
                >
                  {step.state === "done" ? <CheckCircle2 size={18} /> : !isUnlocked ? <Lock size={14} /> : meta[step.key].icon}
                </div>
                <span className={cn("text-[10px] font-bold uppercase tracking-wide text-center", settled ? "text-slate-500 dark:text-slate-400" : isUnlocked ? "text-primary" : "text-slate-400")}>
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
          const isPlanStep = step.key === "plan";

          return (
            <div
              key={step.key}
              className={cn(
                "flex items-start gap-3 p-4 rounded-xl border transition-all",
                (isActive || (isPlanStep && agreedToTerms)) && "border-primary/40 bg-primary/5 shadow-xs",
                isDone && "border-emerald-200 dark:border-emerald-500/20 bg-emerald-50/60 dark:bg-emerald-500/5",
                !isActive && !isDone && !(isPlanStep && agreedToTerms) && "border-slate-100 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--page-body-bg)/40"
              )}
            >
              <div className="mt-0.5 shrink-0">
                {isDone ? (
                  <CheckCircle2 size={20} className="text-emerald-500" />
                ) : isActive || (isPlanStep && agreedToTerms) ? (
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
                      isDone && "bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600",
                      isPlanStep && agreedToTerms && "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-extrabold",
                      isActive && !agreedToTerms && "bg-primary/10 text-primary",
                      !isActive && !isDone && !(isPlanStep && agreedToTerms) && "bg-slate-100 dark:bg-slate-700/50 text-slate-400"
                    )}
                  >
                    {isDone
                      ? t("onb_done", "Done")
                      : isPlanStep && agreedToTerms
                      ? "Unlocked & Ready"
                      : isActive
                      ? t("onb_start", "Start")
                      : isSkipped
                      ? t("onb_trial_active", "Trial active")
                      : t("onb_locked", "Locked")}
                  </span>
                  <h4 className={cn("text-sm font-bold", isActive || isDone || (isPlanStep && agreedToTerms) ? "text-slate-800 dark:text-white" : "text-slate-400 dark:text-slate-500")}>
                    {meta[step.key].title}
                  </h4>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{meta[step.key].desc}</p>

                {/* ALWAYS RENDER Step 3 Agreement box on Step 3 Card */}
                {isPlanStep && (
                  <div className="mt-3.5 p-4 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 space-y-3 shadow-xs">
                    <div className="flex items-center gap-2">
                      <FileText size={16} className="text-primary shrink-0" />
                      <h5 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                        Step 3 Agreement: Platform Terms & Messaging Compliance
                      </h5>
                    </div>

                    <div className="text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-3 rounded-lg border border-slate-200/70 dark:border-slate-800 max-h-28 overflow-y-auto leading-relaxed space-y-1.5 shadow-inner">
                      <p><strong>1. Meta Messaging Compliance:</strong> You agree to send messages only to contacts who have explicitly opted in. Spamming or sending unrequested bulk messages is strictly prohibited under Meta guidelines.</p>
                      <p><strong>2. Acceptable Use Policy:</strong> Usage of the 7-Day Free Trial and subscription features is governed by the Wapzio Terms of Service & Privacy Policy.</p>
                      <p><strong>3. Business Authorization:</strong> By checking &quot;I Agree&quot;, you confirm that you are authorized to act on behalf of your business entity.</p>
                    </div>

                    <label className="flex items-start sm:items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-emerald-50/50 dark:bg-slate-900/80 cursor-pointer hover:border-emerald-500 transition-all select-none">
                      <input
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => handleAgreeChange(e.target.checked)}
                        className="w-4 h-4 mt-0.5 sm:mt-0 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer shrink-0"
                      />
                      <span className="text-xs font-semibold text-slate-800 dark:text-white leading-tight">
                        I have read, understood, and agree to the <a href="/page/terms-and-conditions" target="_blank" className="text-primary hover:underline font-bold">Terms of Service</a> & <a href="/page/privacy-policy" target="_blank" className="text-primary hover:underline font-bold">Messaging Compliance Policy</a>.
                      </span>
                    </label>

                    {!agreedToTerms && (
                      <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                        <Lock size={12} />
                        Check the &quot;I Agree&quot; checkbox above to unlock Step 3 buttons.
                      </p>
                    )}
                  </div>
                )}

                {/* Actions for Step 1, Step 2, and Step 3 */}
                {(isActive || isPlanStep || isSkipped) && (
                  <div className="flex flex-wrap items-center gap-2.5 mt-3">
                    {isPlanStep && canStartTrial && (
                      <Button
                        onClick={handleStartTrial}
                        disabled={isStartingTrial || !agreedToTerms}
                        className={cn(
                          "h-10 px-4 text-white font-bold text-xs rounded-lg active:scale-95 shadow-md flex items-center gap-1.5 cursor-pointer transition-all",
                          agreedToTerms ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20" : "bg-slate-400 cursor-not-allowed opacity-60"
                        )}
                      >
                        <Sparkles size={14} />
                        {isStartingTrial ? t("onb_action_trial_loading", "Activating Trial...") : t("onb_action_trial", "🚀 Start 7-Day Free Trial")}
                      </Button>
                    )}
                    {isPlanStep ? (
                      <Button
                        onClick={() => {
                          if (!agreedToTerms) {
                            toast.error("Please accept the Step 3 agreement checkbox first.");
                            return;
                          }
                          router.push(ROUTES.BillingPlans);
                        }}
                        disabled={!agreedToTerms}
                        className={cn(
                          "h-10 px-4 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:bg-slate-800 dark:text-emerald-300 dark:border-emerald-700 border border-emerald-300 font-bold text-xs rounded-lg active:scale-95 flex items-center gap-1.5 cursor-pointer transition-all",
                          !agreedToTerms && "opacity-50 cursor-not-allowed"
                        )}
                      >
                        <CreditCard size={14} />
                        {t("onb_action_plan", "💳 Buy Plan Now")}
                      </Button>
                    ) : (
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
                    )}
                    {isPlanStep && trialActivated && (
                      <span className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                        <Clock size={13} />
                        {t("onb_trial_running", "Free trial")}: {formattedTimeLeft}
                      </span>
                    )}
                    {step.key === "apply" && (
                      <Button variant="outline" onClick={() => router.push(`${ROUTES.WABAConnection}?tab=manual`)} className="h-10 px-4 font-bold text-xs rounded-lg">
                        {t("apply_waba_migrate", "Migrate from another vendor")}
                      </Button>
                    )}
                  </div>
                )}
                {step.key === "verify" && isActive && <BusinessVerificationGuide />}
              </div>
            </div>
          );
        })}
      </div>

      <ApplyWabaModal open={applyOpen} onOpenChange={setApplyOpen} />
      <CompleteSetupModal open={setupModalOpen} onOpenChange={setSetupModalOpen} onContinueFacebook={() => setApplyOpen(true)} />
    </div>
  );
};

export default SetupStepper;
