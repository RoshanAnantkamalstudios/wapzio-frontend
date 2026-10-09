/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useAcceptAgreementMutation } from "@/src/redux/api/authApi";
import { useGetUserSubscriptionQuery } from "@/src/redux/api/subscriptionApi";
import { useGetBusinessVerificationQuery } from "@/src/redux/api/whatsappApi";
import { useGetEsignConfigQuery } from "@/src/redux/api/esignApi";
import { useAppSelector } from "@/src/redux/hooks";
import { useCallback, useState } from "react";
import { useTrialStatus } from "./useTrialStatus";
import { useWabaConnection } from "./useWabaConnection";

export type OnboardingStepKey = "apply" | "verify" | "agreement" | "esign" | "plan";
export type OnboardingStepState = "done" | "active" | "locked" | "skipped";
export type BusinessVerificationStatus = "unknown" | "verified" | "pending" | "not_verified" | "failed";

export interface OnboardingStep {
  key: OnboardingStepKey;
  index: number;
  state: OnboardingStepState;
  done: boolean;
}

/**
 * Single source of truth for the go-live flow:
 *   1 apply     — WABA created (embedded signup, or migrated in manually)
 *   2 verify    — Meta Business verification for the connected business
 *   3 agreement — Platform Terms & Messaging Compliance Agreement
 *   4 esign     — Aadhaar eSign of that agreement        (only when configured)
 *   5 plan      — a paid plan is bought, or the 7-day free trial was activated
 *
 * WHY eSIGN IS HERE AND NOT AT SIGN-UP
 * ------------------------------------
 * It used to gate registration, and it was the single thing clients named
 * when they said the flow was hard to trust: a stranger who has typed an
 * email address is not going to hand over an Aadhaar OTP to a product they
 * have never seen the inside of. Sitting here, immediately before money
 * changes hands, it is asked of somebody who has an account, a connected
 * number, and a reason to finish — and it still happens before any payment,
 * which is the only placement the agreement itself cares about.
 *
 * The step DISAPPEARS when eSign is not configured, rather than sitting there
 * permanently locked. A half-configured install must not be an install where
 * nobody can buy anything.
 */
export const useOnboardingSteps = () => {
  const { isAuthenticated, user } = useAppSelector((state: any) => state.auth);
  const { wabaId } = useWabaConnection();
  const { hasPaid, isTrialActive, isTrialExpired, formattedTimeLeft } = useTrialStatus();

  // A bare boolean from the server. Nothing else about the signing setup is
  // exposed to the browser, and nothing here needs it.
  const { data: esignConfig, isLoading: esignConfigLoading } = useGetEsignConfigQuery(undefined, { skip: !isAuthenticated });
  const esignEnabled = esignConfig?.data?.enabled === true;

  const [acceptAgreementMutation, { isLoading: isAcceptingAgreement }] = useAcceptAgreementMutation();
  const [agreementOptimistic, setAgreementOptimistic] = useState<boolean>(false);
  const [esignOptimistic, setEsignOptimistic] = useState<boolean>(false);

  // Server-persisted acceptance is the source of truth (legal proof stored on the
  // user record + usage log). The optimistic flag just bridges the gap until the
  // invalidated profile query delivers the updated user object.
  const agreementAccepted = !!user?.messaging_agreement?.accepted || agreementOptimistic;

  // Stable identity: the signing step keeps this across a redirect round trip,
  // and a new function every render would churn its effect.
  const markEsignSigned = useCallback(() => setEsignOptimistic(true), []);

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

  /*
   * Read off the server-held profile, never off anything this browser decided.
   * `signed` is true only once the backend has fetched the signed document from
   * the certifying authority — a redirect landing back on our own URL proves
   * nothing. The optimistic flag only bridges the gap until the invalidated
   * profile query delivers the updated user, same as the agreement above.
   */
  const esignOnFile = !!user?.esign?.signed || esignOptimistic;

  /*
   * WHO THIS STEP IS ACTUALLY ASKED OF.
   *
   * New accounts: everybody, before they can activate anything.
   *
   * NOT accounts that have already activated something. Adding a step in front
   * of a flow people have finished does not move them back one step —
   * `dashboardReady` below would go false and a paying tenant would open the app
   * tomorrow to the welcome screen instead of their inbox. The signature is a
   * precondition of activating a plan, and theirs is already activated; chasing
   * it belongs in a campaign, not in a gate that reads as an outage.
   *
   * "Already activated" is a trial that has been STARTED or a plan that has been
   * PAID FOR — nothing else. It is emphatically NOT `onboarding_completed`,
   * which this originally used and which was wrong: that flag is set back at the
   * business-profile step, so it is true on an account that has just registered
   * and has no plan, no trial and no signature. Every new account was therefore
   * grandfathered out of the step and nobody ever saw it.
   *
   * Anyone who HAS signed keeps seeing the step, ticked. Letting a completed
   * step vanish the moment the plan goes through would be its own small lie.
   */
  const alreadyActivated = !!user?.trial_start_at || planDone;
  const esignRequired = esignEnabled && (esignOnFile || !alreadyActivated);
  const esignDone = !esignRequired || esignOnFile;

  const flags = esignRequired
    ? [applyDone, verifyDone, agreementDone, esignDone, planDone]
    : [applyDone, verifyDone, agreementDone, planDone];
  const keys: OnboardingStepKey[] = esignRequired
    ? ["apply", "verify", "agreement", "esign", "plan"]
    : ["apply", "verify", "agreement", "plan"];

  // Step 2 (Meta business verification) can take days, so agreement (3) opens as
  // soon as apply (1) is done and can be completed while verification is pending.
  // eSign (4) follows the agreement, because signing a document you have not yet
  // accepted is the wrong order. Plan is last and requires every one of them —
  // no trial and no purchase before the business is verified and the agreement
  // is both accepted and signed.
  const stepAvailable: Record<OnboardingStepKey, boolean> = {
    apply: true,
    verify: applyDone,
    agreement: applyDone,
    esign: applyDone && agreementDone,
    plan: applyDone && verifyDone && agreementDone && esignDone,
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
  // The dashboard unlocks only when every step is settled: connected, verified,
  // agreement accepted, signed where signing is configured, and a plan chosen
  // (trial counts).
  const dashboardReady = applyDone && verifyDone && agreementDone && esignDone && (planDone || trialActivated);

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
    esignEnabled,
    esignRequired,
    esignDone,
    esignConfigLoading,
    // Called by the signing step the moment the server confirms a signature, so
    // the Plan step unlocks without waiting on the profile round trip.
    markEsignSigned,
    trialActivated,
    isTrialExpired,
    hasPaid: hasPaid || hasActivePaidPlan,
    formattedTimeLeft,
    setupComplete: applyDone && verifyDone && agreementDone && esignDone,
    isLoading: verificationLoading,
  };
};
