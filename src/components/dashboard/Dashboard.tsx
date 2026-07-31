"use client";

import { useOnboardingSteps } from "@/src/hooks/useOnboardingSteps";
import { useWabaConnection } from "@/src/hooks/useWabaConnection";
import { useAppSelector } from "@/src/redux/hooks";
import confetti from "canvas-confetti";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import ConnectedDashboard from "./ConnectedDashboard";
import OnboardingDashboard from "./OnboardingDashboard";

const Dashboard = () => {
  // Gate: the full analytics dashboard needs a completed Meta Embedded Signup
  // AND all four go-live steps settled (apply, verification, agreement, plan/trial).
  // Anything less keeps the user on the onboarding view with the setup stepper.
  const { isEmbeddedConnected } = useWabaConnection();
  const { allDone, isLoading } = useOnboardingSteps();
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    const isNewRegistration = localStorage.getItem("whatsappcrm_new_registration");
    if (isNewRegistration && btoa(user?.email || "") === isNewRegistration) {
      confetti({
        particleCount: 200,
        spread: 120,
        origin: { y: 0.6 },
        zIndex: 9999,
        colors: ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#059669"],
      });
      localStorage.removeItem("whatsappcrm_new_registration");
    }
  }, [user]);

  if (isEmbeddedConnected && isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return isEmbeddedConnected && allDone ? <ConnectedDashboard /> : <OnboardingDashboard />;
};

export default Dashboard;
