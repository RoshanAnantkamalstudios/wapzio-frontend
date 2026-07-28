/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useGetDashboardQuery } from "@/src/redux/api/dashboardApi";
import { useGetUserSubscriptionQuery } from "@/src/redux/api/subscriptionApi";
import { useGetConnectionsQuery } from "@/src/redux/api/whatsappApi";
import { useAppSelector } from "@/src/redux/hooks";
import { useTrialStatus } from "./useTrialStatus";
import { useWabaConnection } from "./useWabaConnection";

export type OnboardingStepKey = "apply" | "connect" | "message" | "plan";
export type OnboardingStepState = "done" | "active" | "locked" | "skipped";

export interface OnboardingStep {
  key: OnboardingStepKey;
  index: number;
  state: OnboardingStepState;
  done: boolean;
}

/**
 * Single source of truth for the 4-step go-live flow:
 *   1 apply   — WABA created (embedded signup, or migrated in manually)
 *   2 connect — a phone number is linked and registered on that WABA
 *   3 message — at least one outgoing WhatsApp message exists
 *   4 plan    — a paid plan is bought, or the 7-day free trial was activated
 *
 * Steps unlock strictly in order; everything after the first unfinished step is locked.
 * Step 4 state is server-backed (subscription + trial dates), never a local flag, so it
 * survives logout and stays in sync with the sidebar lock (useTrialStatus.isLocked).
 */
export const useOnboardingSteps = () => {
  const { isAuthenticated } = useAppSelector((state: any) => state.auth);
  const { wabaId, wabaType, isConnected } = useWabaConnection();
  const { hasPaid, isTrialActive, isTrialExpired, formattedTimeLeft } = useTrialStatus();

  // Phone numbers only matter once a WABA exists. Dashboard is queried without a date
  // range on purpose — "first message sent" is all-time, not this-period. Nothing
  // invalidates the Dashboard tag when a message is sent, so refetch on remount to
  // pick up progress made on other pages (send campaign → back to dashboard).
  const { data: connectionsData, isLoading: connectionsLoading } = useGetConnectionsQuery(undefined, { skip: !wabaId, refetchOnMountOrArgChange: 60 });
  const { data: dashboardData, isLoading: dashboardLoading } = useGetDashboardQuery(undefined, { skip: !wabaId, refetchOnMountOrArgChange: 60 });
  const { data: subscriptionRes } = useGetUserSubscriptionQuery(undefined, { skip: !isAuthenticated });

  const phoneNumbers = (connectionsData?.data || []).flatMap((waba: any) => waba.phone_numbers || []);
  // registration_status is only sent by newer backends — when it's missing, a linked number counts as connected.
  const registeredPhone = phoneNumbers.find((p: any) =>
    p.registration_status === undefined ? true : ["registered", "not_required"].includes(p.registration_status)
  );
  const pendingPinPhone = phoneNumbers.find((p: any) => p.registration_status === "pin_required");

  const totalMessagesSent = dashboardData?.data?.counts?.totalMessagesSent || 0;

  // Baileys (QR) numbers have no Cloud API registration step — a live socket is the whole story.
  const isBaileys = wabaType === "baileys";

  // Paid = a real (non-trial) subscription is active. user.has_paid kept as an extra signal.
  const subscription: any = subscriptionRes?.data;
  const hasActivePaidPlan = !Array.isArray(subscription) && subscription?.status === "active";

  // Free trial running counts as "settled" for step 4 — the user picked trial over a package.
  const trialActivated = isTrialActive && !hasPaid;

  const applyDone = !!wabaId;
  const connectDone = applyDone && isConnected && (isBaileys || !!registeredPhone);
  const messageDone = connectDone && totalMessagesSent > 0;
  const planDone = hasPaid || hasActivePaidPlan;

  const flags = [applyDone, connectDone, messageDone, planDone];
  const keys: OnboardingStepKey[] = ["apply", "connect", "message", "plan"];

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
    // Step 4 details the UI needs: trial vs paid vs "not started yet".
    trialActivated,
    isTrialExpired,
    hasPaid: hasPaid || hasActivePaidPlan,
    formattedTimeLeft,
    /** Setup steps 1-3 finished — required before the free trial can be activated. */
    setupComplete: applyDone && connectDone && messageDone,
    pendingPinPhoneId: pendingPinPhone?.phone_number_id || null,
    totalMessagesSent,
    isLoading: connectionsLoading || dashboardLoading,
  };
};
