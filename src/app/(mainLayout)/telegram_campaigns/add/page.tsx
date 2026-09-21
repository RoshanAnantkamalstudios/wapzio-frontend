"use client";

// Telegram is hidden from the client UI — constants/featureFlags.ts. The route
// file stays in place so flipping TELEGRAM_UI_ENABLED back to true restores the
// page; until then a direct URL hit renders the 404 page.

import { notFound } from "next/navigation";
import CampaignWizard from "@/src/components/campaigns/wizard/CampaignWizard";
import { TELEGRAM_UI_ENABLED } from "@/src/constants";

export default function CreateCampaignPage() {
  if (!TELEGRAM_UI_ENABLED) notFound();

  return <CampaignWizard platform="telegram" />;
}
