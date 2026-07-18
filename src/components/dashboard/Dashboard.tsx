"use client";

import { useWabaConnection } from "@/src/hooks/useWabaConnection";
import { useAppSelector } from "@/src/redux/hooks";
import confetti from "canvas-confetti";
import { useEffect } from "react";
import ConnectedDashboard from "./ConnectedDashboard";
import OnboardingDashboard from "./OnboardingDashboard";

const Dashboard = () => {
  // Gate: only a completed Meta Embedded Signup shows the full analytics dashboard.
  // Everyone else (no WABA, or connected via QR / manual) sees onboarding.
  const { isEmbeddedConnected } = useWabaConnection();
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

  return isEmbeddedConnected ? <ConnectedDashboard /> : <OnboardingDashboard />;
};

export default Dashboard;
