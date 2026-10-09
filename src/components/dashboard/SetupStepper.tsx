"use client";

import ApplyWabaModal from "@/src/components/waba/ApplyWabaModal";
import CompleteSetupModal from "@/src/components/waba/CompleteSetupModal";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { useOnboardingSteps, type OnboardingStepKey } from "@/src/hooks/useOnboardingSteps";
import { cn } from "@/src/lib/utils";
import { useCompleteOnboardingMutation } from "@/src/redux/api/authApi";
import { useAppSelector } from "@/src/redux/hooks";
import { BadgeCheck, CheckCircle2, Clock, CreditCard, Facebook, FileSignature, FileText, Lock, MessageSquare, PartyPopper, Rocket, Sparkles, ChevronDown } from "lucide-react";
import BusinessVerificationGuide from "./BusinessVerificationGuide";
import EsignStep from "./EsignStep";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface SetupStepperProps {
  /** "full" = dashboard card with all 4 steps; "compact" = one-line progress banner. */
  variant?: "full" | "compact";
  className?: string;
}

const SetupStepper = ({ variant = "full", className }: SetupStepperProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const [applyOpen, setApplyOpen] = useState(false);
  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [termsChecked, setTermsChecked] = useState(false);
  const [privacyChecked, setPrivacyChecked] = useState(false);
  const [metaChecked, setMetaChecked] = useState(false);
  const agreeChecked = termsChecked && privacyChecked && metaChecked;
  const [expandedOverride, setExpandedOverride] = useState<Record<string, boolean>>({});

  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const [completeOnboarding, { isLoading: isStartingTrial }] = useCompleteOnboardingMutation();

  const {
    steps,
    activeStep,
    completedCount,
    totalSteps,
    progress,
    allDone,
    acceptAgreement,
    isAcceptingAgreement,
    trialActivated,
    isTrialExpired,
    hasPaid,
    formattedTimeLeft,
    esignDone,
    markEsignSigned,
  } = useOnboardingSteps();

  const canStartTrial = !trialActivated && !isTrialExpired;

  const handleStartTrial = async () => {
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

  const handleAcceptAgreement = async () => {
    if (!agreeChecked) {
      toast.error("Please agree to all terms and conditions to continue.");
      return;
    }
    try {
      await acceptAgreement();
      toast.success("Agreement accepted. The next step is now unlocked.");
    } catch (err) {
      const message = (err as { data?: { message?: string } })?.data?.message;
      toast.error(message || "Could not save your agreement. Please try again.");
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
    agreement: {
      title: t("onb_step_agreement", "Platform Terms & Messaging Compliance Agreement"),
      desc: t("onb_step_agreement_desc", "Review and accept the platform messaging terms & compliance guidelines to unlock the next step."),
      short: t("onb_step_agreement_short", "Agreement"),
      icon: <FileText size={16} />,
    },
    esign: {
      title: t("onb_step_esign", "Sign the agreement with Aadhaar"),
      desc: t("onb_step_esign_desc", "Put an Aadhaar eSign on the agreement you just accepted. One OTP, on the certifying authority's page — required before a plan can be activated."),
      short: t("onb_step_esign_short", "eSign"),
      icon: <FileSignature size={16} />,
    },
    plan: {
      title: t("onb_step_trial", "Activate 7-Day Free Trial or Upgrade Plan"),
      desc: t("onb_step_trial_desc", "Start your 7-day full feature trial or choose a subscription plan to unlock all modules."),
      short: t("onb_step_plan_short", "Plan"),
      icon: <CreditCard size={16} />,
    },
  };

  // ---- compact banner ----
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
          {activeStep && activeStep.key === "agreement" && (
            <Button onClick={handleAcceptAgreement} disabled={isAcceptingAgreement} className="h-10 px-4 text-white font-bold text-xs rounded-lg bg-primary hover:bg-primary/90">
              {isAcceptingAgreement ? "Saving..." : "I Agree & Continue"}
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
          <p className="text-xs text-slate-500 dark:text-slate-400">{t("onb_setup_subtitle_n", "{{total}} steps to go live", { total: totalSteps })}</p>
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
                <button 
                  onClick={() => setExpandedOverride(prev => ({ ...prev, [step.key]: !(expandedOverride[step.key] ?? isActive) }))}
                  className="w-full flex items-center justify-between text-left focus:outline-none cursor-pointer"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={cn(
                        "text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full",
                        isActive && "bg-primary/10 text-primary",
                        isDone && "bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600",
                        (step.state === "locked" || isSkipped) && "bg-slate-100 dark:bg-slate-700/50 text-slate-400"
                      )}
                    >
                      {isDone ? t("onb_done", "Done") : isActive ? t("onb_start", "Start") : isSkipped ? t("onb_trial_active", "Trial active") : t("onb_locked", "Locked")}
                    </span>
                    <h4 className={cn("text-sm font-bold", isActive || isDone ? "text-slate-800 dark:text-white" : "text-slate-400 dark:text-slate-500")}>{meta[step.key].title}</h4>
                  </div>
                  <ChevronDown size={18} className={cn("text-slate-400 transition-transform", (expandedOverride[step.key] ?? isActive) && "rotate-180")} />
                </button>
                
                {(expandedOverride[step.key] ?? isActive) && (
                  <div className="mt-1 animate-in fade-in slide-in-from-top-2 duration-200">
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{meta[step.key].desc}</p>

                {/* STEP 3: AGREEMENT CARD BODY */}
                {step.key === "agreement" && (
                  <div className="mt-3.5 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-6 shadow-xs">
                    
                    {/* Block 1: Terms of Service */}
                    <div className="space-y-3">
                      <h5 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 text-sm">
                        1. Terms of Service
                        {termsChecked && <CheckCircle2 size={16} className="text-emerald-500" />}
                        <span className="text-xs font-semibold text-slate-400 ml-auto">(Required)</span>
                      </h5>
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-700/50">
                        <a
                          href="/docs/Terms of Service.pdf"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-[13px] font-bold text-primary hover:underline mb-4"
                        >
                          <FileText size={16} />
                          View Document
                        </a>
                        <label className="flex items-start gap-3 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={termsChecked}
                            onChange={(e) => setTermsChecked(e.target.checked)}
                            className="mt-0.5 w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer accent-primary"
                          />
                          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                            I have read and agree to the Wapzio Terms of Service.
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Block 2: Privacy & Data Processing */}
                    <div className="space-y-3">
                      <h5 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 text-sm">
                        2. Privacy & Data Processing
                        {privacyChecked && <CheckCircle2 size={16} className="text-emerald-500" />}
                        <span className="text-xs font-semibold text-slate-400 ml-auto">(Required)</span>
                      </h5>
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-700/50">
                        <a
                          href="/docs/Privacy & Data Processing .pdf"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-[13px] font-bold text-primary hover:underline mb-4"
                        >
                          <FileText size={16} />
                          View Document
                        </a>
                        <label className="flex items-start gap-3 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={privacyChecked}
                            onChange={(e) => setPrivacyChecked(e.target.checked)}
                            className="mt-0.5 w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer accent-primary"
                          />
                          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                            I understand and agree to Wapzio's Privacy & Data Processing Terms.
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Block 3: Meta & WhatsApp Compliance */}
                    <div className="space-y-3">
                      <h5 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 text-sm">
                        3. Meta & WhatsApp Compliance
                        {metaChecked && <CheckCircle2 size={16} className="text-emerald-500" />}
                        <span className="text-xs font-semibold text-slate-400 ml-auto">(Required)</span>
                      </h5>
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-700/50">
                        <a
                          href="/docs/Meta & WhatsApp Compliance .pdf"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-[13px] font-bold text-primary hover:underline mb-4"
                        >
                          <FileText size={16} />
                          View Document
                        </a>
                        <label className="flex items-start gap-3 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={metaChecked}
                            onChange={(e) => setMetaChecked(e.target.checked)}
                            className="mt-0.5 w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer accent-primary"
                          />
                          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                            I agree to comply with Meta and WhatsApp Business Platform policies.
                          </span>
                        </label>
                      </div>
                    </div>

                    {!agreeChecked && (
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 p-2.5 rounded-lg border border-amber-200 dark:border-amber-900/50">
                        <Lock size={13} className="shrink-0 text-amber-600" />
                        <span>Check all required agreements above to continue.</span>
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                      <Button
                        onClick={handleAcceptAgreement}
                        disabled={!agreeChecked || isAcceptingAgreement}
                        className={cn(
                          "h-10 px-5 text-white font-bold text-xs rounded-lg active:scale-95 transition-all shadow-md flex items-center gap-1.5",
                          agreeChecked && !isAcceptingAgreement
                            ? "bg-primary hover:bg-primary/90 opacity-100 cursor-pointer"
                            : "bg-slate-300 dark:bg-slate-700 text-slate-500 cursor-not-allowed opacity-60"
                        )}
                      >
                        <CheckCircle2 size={15} />
                        {isAcceptingAgreement ? "Saving..." : "I Agree & Continue"}
                      </Button>
                    </div>
                  </div>
                )}

                {/* STEP 1 & STEP 2 ACTIONS */}
                {step.key === "apply" && (
                  <div className="flex flex-wrap items-center gap-2.5 mt-3">
                    <Button onClick={() => setApplyOpen(true)} className="h-10 px-4 text-white font-bold text-xs rounded-lg bg-[#1877F2] hover:bg-[#166FE5] active:scale-95 flex items-center gap-2">
                      <Facebook size={14} />
                      {t("continue_with_facebook", "Continue With Facebook")}
                    </Button>
                    <Button variant="outline" onClick={() => router.push(`${ROUTES.WABAConnection}?tab=manual`)} className="h-10 px-4 font-bold text-xs rounded-lg">
                      {t("apply_waba_migrate", "Migrate from another vendor")}
                    </Button>
                  </div>
                )}

                {step.key === "verify" && <BusinessVerificationGuide />}

                {/* STEP 4: AADHAAR eSIGN.
                    Shown while locked — reading ahead is useful — but the button is
                    disabled until apply and agreement are done. It is not a harmless
                    press: every start is a transaction the TSP bills us for, capped
                    at five an hour per email, and signing an agreement that has not
                    been accepted yet inverts the order this step exists to enforce. */}
                {step.key === "esign" && <EsignStep signed={esignDone} locked={step.state === "locked"} onSigned={markEsignSigned} />}

                {/* STEP 4: PLAN ACTIONS — hidden while locked (steps 1-3 incomplete),
                    since expanding a locked card must not expose working buttons. */}
                {step.key === "plan" && step.state !== "locked" && (
                  <div className="flex flex-wrap items-center gap-2.5 mt-3">
                    {step.key === "plan" && canStartTrial && (
                      <Button
                        onClick={handleStartTrial}
                        disabled={isStartingTrial}
                        className="h-10 px-4 text-white font-bold text-xs rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-95 shadow-md flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles size={14} />
                        {isStartingTrial ? t("onb_action_trial_loading", "Activating Trial...") : t("onb_action_trial", "🚀 Start 7-Day Free Trial")}
                      </Button>
                    )}
                    {step.key === "plan" && (
                      <Button
                        onClick={() => router.push(ROUTES.BillingPlans)}
                        className="h-10 px-4 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:bg-slate-800 dark:text-emerald-300 dark:border-emerald-700 border border-emerald-300 font-bold text-xs rounded-lg active:scale-95 flex items-center gap-1.5 cursor-pointer"
                      >
                        <CreditCard size={14} />
                        {t("onb_action_plan", "💳 Buy Plan Now")}
                      </Button>
                    )}
                    {step.key === "plan" && trialActivated && (
                      <span className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                        <Clock size={13} />
                        {t("onb_trial_running", "Free trial")}: {formattedTimeLeft}
                      </span>
                    )}
                  </div>
                )}
                  </div>
                )}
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
