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
  daysLeft: number;
  hoursLeft: number;
  minutesLeft: number;
  secondsLeft: number;
  formattedTimeLeft: string;
}

export const useTrialStatus = (): TrialStatus => {
  const { user } = useAppSelector((state: any) => state.auth);

  const hasPaid = Boolean(user?.has_paid);
  const onboardingCompleted = Boolean(user?.onboarding_completed || user?.business_profile_completed);

  // If user has trial dates, use them; fallback: default to 7 days from user creation or active trial
  const trialStartAt = user?.trial_start_at ? new Date(user.trial_start_at) : (user?.created_at ? new Date(user.created_at) : null);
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
    return {
      hasPaid: true,
      onboardingCompleted: true,
      trialStartAt,
      trialExpiresAt,
      isTrialActive: false,
      isTrialExpired: false,
      daysLeft: 999,
      hoursLeft: 0,
      minutesLeft: 0,
      secondsLeft: 0,
      formattedTimeLeft: "Unlimited Paid Plan",
    };
  }

  if (!trialExpiresAt) {
    return {
      hasPaid: false,
      onboardingCompleted,
      trialStartAt: null,
      trialExpiresAt: null,
      isTrialActive: true,
      isTrialExpired: false,
      daysLeft: 7,
      hoursLeft: 0,
      minutesLeft: 0,
      secondsLeft: 0,
      formattedTimeLeft: "7 Days Left",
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

  return {
    hasPaid: false,
    onboardingCompleted,
    trialStartAt,
    trialExpiresAt,
    isTrialActive: true,
    isTrialExpired: false,
    daysLeft: days,
    hoursLeft: hours,
    minutesLeft: minutes,
    secondsLeft: seconds,
    formattedTimeLeft,
  };
};
