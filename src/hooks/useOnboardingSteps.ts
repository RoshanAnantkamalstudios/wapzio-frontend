/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useAcceptAgreementMutation } from "@/src/redux/api/authApi";
import { useGetUserSubscriptionQuery } from "@/src/redux/api/subscriptionApi";
import { useGetBusinessVerificationQuery } from "@/src/redux/api/whatsappApi";
import { useAppSelector } from "@/src/redux/hooks";
import { useState } from "react";
import { useTrialStatus } from "./useTrialStatus";
import { useWabaConnection } from "./useWabaConnection";

export type OnboardingStepKey = "apply" | "verify" | "agreement" | "plan";
export type OnboardingStepState = "done" | "active" | "locked" | "skipped";
export type BusinessVerificationStatus = "unknown" | "verified" | "pending" | "not_verified" | "failed";

export interface OnboardingStep {
  key: OnboardingStepKey;
  index: number;
  state: OnboardingStepState;
  done: boolean;
}

/**
 * Single source of truth for the 4-step go-live flow:
 *   1 apply     — WABA created (embedded signup, or migrated in manually)
 *   2 verify    — Meta Business verification for the connected business
 *   3 agreement — Platform Terms & Messaging Compliance Agreement
 *   4 plan      — a paid plan is bought, or the 7-day free trial was activated
 */
export const useOnboardingSteps = () => {
  const { isAuthenticated, user } = useAppSelector((state: any) => state.auth);
  const { wabaId } = useWabaConnection();
  const { hasPaid, isTrialActive, isTrialExpired, formattedTimeLeft } = useTrialStatus();

  const [acceptAgreementMutation, { isLoading: isAcceptingAgreement }] = useAcceptAgreementMutation();
  const [agreementOptimistic, setAgreementOptimistic] = useState<boolean>(false);

  // Server-persisted acceptance is the source of truth (legal proof stored on the
  // user record + usage log). The optimistic flag just bridges the gap until the
  // invalidated profile query delivers the updated user object.
  const agreementAccepted = !!user?.messaging_agreement?.accepted || agreementOptimistic;

  const acceptAgreement = async () => {
    await acceptAgreementMutation().unwrap();
    setAgreementOptimistic(true);
  };

  const {
    data: verificationRes,
    isLoading: verificationLoading,
    isFetching: verificationFetching,
    refetch: refetchVerification,
  } = useGetBusinessVerificationQuery(undefined, { skip: !wabaId, refetchOnMountOrArgChange: 60 });

  const { data: subscriptionRes } = useGetUserSubscriptionQuery(undefined, { skip: !isAuthenticated });

  const verification = verificationRes?.data;
  const verificationStatus: BusinessVerificationStatus = verification?.verification_status || "unknown";

  const subscription: any = subscriptionRes?.data;
  const hasActivePaidPlan = !Array.isArray(subscription) && subscription?.status === "active";
  const trialActivated = isTrialActive && !hasPaid;

  const applyDone = !!wabaId;
  const verifyDone = applyDone && verificationStatus === "verified";
  // Agreement can be completed once user accepts terms
  const agreementDone = agreementAccepted;
  const planDone = hasPaid || hasActivePaidPlan;

  const flags = [applyDone, verifyDone, agreementDone, planDone];
  const keys: OnboardingStepKey[] = ["apply", "verify", "agreement", "plan"];

  // Step 2 (Meta business verification) can take days and must not block the rest:
  // agreement (3) opens as soon as apply (1) is done, and plan (4) opens once
  // apply + agreement are done — verification keeps showing as its own pending step.
  const stepAvailable: Record<OnboardingStepKey, boolean> = {
    apply: true,
    verify: applyDone,
    agreement: applyDone,
    plan: applyDone && agreementDone,
  };

  const steps: OnboardingStep[] = keys.map((key, index) => {
    const done = flags[index];
    let state: OnboardingStepState = "locked";
    if (done) state = "done";
    else if (key === "plan" && trialActivated) state = "skipped";
    else if (stepAvailable[key]) state = "active";
    return { key, index, state, done };
  });

  const activeIndex = steps.findIndex((s) => s.state === "active");

  const settledCount = steps.filter((s) => s.state === "done" || s.state === "skipped").length;
  const allDone = settledCount === steps.length;
  // The dashboard (and the app) unlocks once the tenant has connected WhatsApp,
  // accepted the agreement and chosen a plan (trial counts). Verification pending
  // is surfaced by the compact stepper banner instead of locking everything.
  const dashboardReady = applyDone && agreementDone && (planDone || trialActivated);

  return {
    steps,
    activeIndex,
    activeStep: activeIndex === -1 ? null : steps[activeIndex],
    completedCount: settledCount,
    totalSteps: steps.length,
    progress: Math.round((settledCount / steps.length) * 100),
    allDone,
    dashboardReady,
    agreementAccepted,
    acceptAgreement,
    isAcceptingAgreement,
    verificationStatus,
    businessId: verification?.business_id || null,
    businessName: verification?.business_name || null,
    verificationCheckedAt: verification?.checked_at || null,
    verificationMessage: verification?.message,
    isVerificationChecking: verificationFetching,
    refetchVerification,
    trialActivated,
    isTrialExpired,
    hasPaid: hasPaid || hasActivePaidPlan,
    formattedTimeLeft,
    setupComplete: applyDone && verifyDone && agreementDone,
    isLoading: verificationLoading,
  };
};
