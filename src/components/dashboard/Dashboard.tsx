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
  // Gate: the full analytics dashboard needs a working WhatsApp connection —
  // Embedded Signup, manual Cloud API credentials, or a live QR session all
  // count, since owners of purchased numbers connect manually — AND apply +
  // agreement + plan/trial settled. Business verification (step 2) is Meta-side
  // and can take days, so it shows as a pending banner instead of blocking.
  // Anything less keeps the user on the onboarding view with the setup stepper.
  const { isConnected } = useWabaConnection();
  const { dashboardReady, isLoading } = useOnboardingSteps();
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

  if (isConnected && isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return isConnected && dashboardReady ? <ConnectedDashboard /> : <OnboardingDashboard />;
};

export default Dashboard;
