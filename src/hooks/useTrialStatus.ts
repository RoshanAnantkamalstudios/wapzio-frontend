/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useAppSelector } from "@/src/redux/hooks";
import { useEffect, useState } from "react";

export interface TrialStatus {
  hasPaid: boolean;
  onboardingCompleted: boolean;
  trialStartAt: Date | null;
  trialExpiresAt: Date | null;
  isTrialActive: boolean;
  isTrialExpired: boolean;
  isLocked: boolean;
  /** Owner account has not yet accepted the step-3 agreement — modules stay locked even on a paid plan. */
  agreementPending: boolean;
  daysLeft: number;
  hoursLeft: number;
  minutesLeft: number;
  secondsLeft: number;
  formattedTimeLeft: string;
}

export const useTrialStatus = (): TrialStatus => {
  const { user } = useAppSelector((state: any) => state.auth);

  const hasPaid = Boolean(user?.has_paid);
  const onboardingCompleted = Boolean(user?.onboarding_completed || user?.business_profile_completed || user?.trial_start_at);
  // Step 3 of onboarding is a legal prerequisite for using the platform. Only the
  // tenant owner (role "user") signs it — staff/agent accounts ride on the owner's.
  const agreementPending = user?.role === "user" && !user?.messaging_agreement?.accepted;

  const trialStartAt = user?.trial_start_at ? new Date(user.trial_start_at) : null;
  const trialExpiresAt = user?.trial_expires_at
    ? new Date(user.trial_expires_at)
    : trialStartAt
    ? new Date(trialStartAt.getTime() + 7 * 24 * 60 * 60 * 1000)
    : null;

  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);


  if (hasPaid) {
    // Paid (or admin-assigned) plan alone is not enough — the agreement step must
    // be completed before the app unlocks, even when an admin activated the plan.
    return {
      hasPaid: true,
      onboardingCompleted: true,
      trialStartAt,
      trialExpiresAt,
      isTrialActive: false,
      isTrialExpired: false,
      isLocked: agreementPending,
      agreementPending,
      daysLeft: 999,
      hoursLeft: 0,
      minutesLeft: 0,
      secondsLeft: 0,
      formattedTimeLeft: agreementPending ? "Agreement Required" : "Unlimited Paid Plan",
    };
  }

  // If user has not started trial / not completed onboarding setup yet -> ALL modules locked with crown!
  if (!onboardingCompleted || !trialExpiresAt) {
    return {
      hasPaid: false,
      onboardingCompleted: false,
      trialStartAt: null,
      trialExpiresAt: null,
      isTrialActive: false,
      isTrialExpired: false,
      isLocked: true,
      agreementPending,
      daysLeft: 0,
      hoursLeft: 0,
      minutesLeft: 0,
      secondsLeft: 0,
      formattedTimeLeft: "Setup Required",
    };
  }

  const diffMs = trialExpiresAt.getTime() - now.getTime();
  const isTrialActive = diffMs > 0;
  const isTrialExpired = !isTrialActive;

  if (isTrialExpired) {
    return {
      hasPaid: false,
      onboardingCompleted,
      trialStartAt,
      trialExpiresAt,
      isTrialActive: false,
      isTrialExpired: true,
      isLocked: true,
      agreementPending,
      daysLeft: 0,
      hoursLeft: 0,
      minutesLeft: 0,
      secondsLeft: 0,
      formattedTimeLeft: "Trial Expired",
    };
  }

  const totalSecs = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSecs / (3600 * 24));
  const hours = Math.floor((totalSecs % (3600 * 24)) / 3600);
  const minutes = Math.floor((totalSecs % 3600) / 60);
  const seconds = totalSecs % 60;

  const formattedTimeLeft = `${days}d ${hours}h ${minutes}m ${seconds}s`;

  // Active trial still needs the agreement signed before modules unlock.
  return {
    hasPaid: false,
    onboardingCompleted: true,
    trialStartAt,
    trialExpiresAt,
    isTrialActive: true,
    isTrialExpired: false,
    isLocked: agreementPending,
    agreementPending,
    daysLeft: days,
    hoursLeft: hours,
    minutesLeft: minutes,
    secondsLeft: seconds,
    formattedTimeLeft,
  };
};
