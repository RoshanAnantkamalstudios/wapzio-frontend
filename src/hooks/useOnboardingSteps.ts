/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useGetUserSubscriptionQuery } from "@/src/redux/api/subscriptionApi";
import { useGetBusinessVerificationQuery } from "@/src/redux/api/whatsappApi";
import { useAppSelector } from "@/src/redux/hooks";
import { useTrialStatus } from "./useTrialStatus";
import { useWabaConnection } from "./useWabaConnection";

export type OnboardingStepKey = "apply" | "verify" | "plan";
export type OnboardingStepState = "done" | "active" | "locked" | "skipped";
export type BusinessVerificationStatus = "unknown" | "verified" | "pending" | "not_verified" | "failed";

export interface OnboardingStep {
  key: OnboardingStepKey;
  index: number;
  state: OnboardingStepState;
  done: boolean;
}

/**
 * Single source of truth for the 3-step go-live flow:
 *   1 apply  — WABA created (embedded signup, or migrated in manually)
 *   2 verify — Meta Business verification for the connected business
 *   3 plan   — a paid plan is bought, or the 7-day free trial was activated
 *
 * Steps unlock strictly in order; everything after the first unfinished step is locked.
 * Step 3 state is server-backed (subscription + trial dates), never a local flag, so it
 * survives logout and stays in sync with the sidebar lock (useTrialStatus.isLocked).
 */
export const useOnboardingSteps = () => {
  const { isAuthenticated } = useAppSelector((state: any) => state.auth);
  const { wabaId } = useWabaConnection();
  const { hasPaid, isTrialActive, isTrialExpired, formattedTimeLeft } = useTrialStatus();

  // Verification is only meaningful once a WABA exists. Meta can flip the status at any
  // time (review finished), so re-check on remount rather than trusting a cold cache.
  const {
    data: verificationRes,
    isLoading: verificationLoading,
    isFetching: verificationFetching,
    refetch: refetchVerification,
  } = useGetBusinessVerificationQuery(undefined, { skip: !wabaId, refetchOnMountOrArgChange: 60 });

  const { data: subscriptionRes } = useGetUserSubscriptionQuery(undefined, { skip: !isAuthenticated });

  const verification = verificationRes?.data;
  const verificationStatus: BusinessVerificationStatus = verification?.verification_status || "unknown";

  // Paid = a real (non-trial) subscription is active. user.has_paid kept as an extra signal.
  const subscription: any = subscriptionRes?.data;
  const hasActivePaidPlan = !Array.isArray(subscription) && subscription?.status === "active";

  // Free trial running counts as "settled" for the plan step — trial was picked over a package.
  const trialActivated = isTrialActive && !hasPaid;

  const applyDone = !!wabaId;
  const verifyDone = applyDone && verificationStatus === "verified";
  const planDone = hasPaid || hasActivePaidPlan;

  const flags = [applyDone, verifyDone, planDone];
  const keys: OnboardingStepKey[] = ["apply", "verify", "plan"];

  // First unfinished step is active; the plan step counts as settled while the trial runs.
  const activeIndex = flags.findIndex((f, i) => !f && !(keys[i] === "plan" && trialActivated));

  const steps: OnboardingStep[] = keys.map((key, index) => {
    const done = flags[index];
    let state: OnboardingStepState = "locked";
    if (done) state = "done";
    else if (key === "plan" && trialActivated) state = "skipped";
    else if (index === activeIndex) state = "active";
    return { key, index, state, done };
  });

  const settledCount = steps.filter((s) => s.state === "done" || s.state === "skipped").length;
  const allDone = activeIndex === -1;

  return {
    steps,
    activeIndex,
    activeStep: activeIndex === -1 ? null : steps[activeIndex],
    completedCount: settledCount,
    totalSteps: steps.length,
    progress: Math.round((settledCount / steps.length) * 100),
    allDone,
    // Business verification details for the step-2 guide.
    verificationStatus,
    businessId: verification?.business_id || null,
    businessName: verification?.business_name || null,
    verificationCheckedAt: verification?.checked_at || null,
    verificationMessage: verification?.message,
    isVerificationChecking: verificationFetching,
    refetchVerification,
    // Plan step details: trial vs paid vs "not started yet".
    trialActivated,
    isTrialExpired,
    hasPaid: hasPaid || hasActivePaidPlan,
    formattedTimeLeft,
    /** Setup steps 1-2 finished — the go-live requirements before choosing a package. */
    setupComplete: applyDone && verifyDone,
    isLoading: verificationLoading,
  };
};
