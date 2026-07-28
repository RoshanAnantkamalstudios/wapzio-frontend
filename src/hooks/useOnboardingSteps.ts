/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useGetDashboardQuery } from "@/src/redux/api/dashboardApi";
import { useGetUserSubscriptionQuery } from "@/src/redux/api/subscriptionApi";
import { useGetConnectionsQuery } from "@/src/redux/api/whatsappApi";
import { useAppSelector } from "@/src/redux/hooks";
import { useCallback, useSyncExternalStore } from "react";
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

/** Plan step can be dismissed ("I'll stay on the free trial") — remembered per user, client side only. */
const skipStorageKey = (userId?: string) => `wapzio_plan_step_skipped_${userId || "anon"}`;

// localStorage isn't reactive, so mirror it through a tiny store: writes in this tab notify
// listeners directly, the storage event covers other tabs.
const skipListeners = new Set<() => void>();
const subscribeSkip = (cb: () => void) => {
  skipListeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    skipListeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
};

/**
 * Single source of truth for the 4-step go-live flow:
 *   1 apply   — WABA created (embedded signup, or migrated in manually)
 *   2 connect — a phone number is linked and registered on that WABA
 *   3 message — at least one outgoing WhatsApp message exists
 *   4 plan    — a paid plan is bought, or the user chose to stay on the free trial
 *
 * Steps unlock strictly in order; everything after the first unfinished step is locked.
 */
export const useOnboardingSteps = () => {
  const { user, isAuthenticated } = useAppSelector((state: any) => state.auth);
  const { wabaId, wabaType, isConnected } = useWabaConnection();
  const { hasPaid } = useTrialStatus();

  // Phone numbers only matter once a WABA exists. Dashboard is queried without a date
  // range on purpose — "first message sent" is all-time, not this-period. Nothing
  // invalidates the Dashboard tag when a message is sent, so refetch on remount to
  // pick up progress made on other pages (send campaign → back to dashboard).
  const { data: connectionsData, isLoading: connectionsLoading } = useGetConnectionsQuery(undefined, { skip: !wabaId, refetchOnMountOrArgChange: 60 });
  const { data: dashboardData, isLoading: dashboardLoading } = useGetDashboardQuery(undefined, { skip: !wabaId, refetchOnMountOrArgChange: 60 });
  const { data: subscriptionRes } = useGetUserSubscriptionQuery(undefined, { skip: !isAuthenticated });

  const planSkipped = useSyncExternalStore(
    subscribeSkip,
    () => localStorage.getItem(skipStorageKey(user?._id || user?.id)) === "1",
    () => false
  );

  const skipPlanStep = useCallback(() => {
    localStorage.setItem(skipStorageKey(user?._id || user?.id), "1");
    skipListeners.forEach((l) => l());
  }, [user?._id, user?.id]);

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

  const applyDone = !!wabaId;
  const connectDone = applyDone && isConnected && (isBaileys || !!registeredPhone);
  const messageDone = connectDone && totalMessagesSent > 0;
  const planDone = hasPaid || hasActivePaidPlan;

  const flags = [applyDone, connectDone, messageDone, planDone];
  const keys: OnboardingStepKey[] = ["apply", "connect", "message", "plan"];

  // First unfinished step is active; the plan step counts as settled once skipped.
  const activeIndex = flags.findIndex((f, i) => !f && !(keys[i] === "plan" && planSkipped));

  const steps: OnboardingStep[] = keys.map((key, index) => {
    const done = flags[index];
    let state: OnboardingStepState = "locked";
    if (done) state = "done";
    else if (key === "plan" && planSkipped) state = "skipped";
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
    planSkipped,
    skipPlanStep,
    pendingPinPhoneId: pendingPinPhone?.phone_number_id || null,
    totalMessagesSent,
    isLoading: connectionsLoading || dashboardLoading,
  };
};
