import type { Metadata } from "next";
import { JoinPlanPage } from "@/src/components/auth/JoinPlanPage";

/**
 * The link a private plan is sold through: /join/<share token>.
 *
 * It shows what the client is being given and hands them to the normal
 * registration form with the token attached. Everything after that — OTP,
 * business profile, login, embedded signup — is the standard onboarding.
 *
 * noindex/nofollow: these links are handed to named clients, and a private plan
 * that turns up in search results is not private.
 */
export const metadata: Metadata = {
  title: "Activate Your Wapzio Plan",
  robots: { index: false, follow: false },
};

const Page = async ({ params }: { params: Promise<{ token: string }> }) => {
  const { token } = await params;
  return <JoinPlanPage token={token} />;
};

export default Page;
