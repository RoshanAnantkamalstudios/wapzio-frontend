import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import ConsentScreen from "@/src/components/oauth/ConsentScreen";

// Deliberately NOT under (mainLayout): that layout's requireSession() sends an
// anonymous visitor to the marketing landing page with no memory of what they
// were trying to reach — fine for a stray dashboard URL, but it silently drops
// the pending OAuth request an AI client is waiting on. This page does its own
// check and sends the person back here, through login, once they're signed in.
const OAuthConsentPage = async ({ searchParams }: { searchParams: Promise<{ txn?: string }> }) => {
  const { txn } = await searchParams;
  const session = await getServerSession(authoption);

  if (!session) {
    const callbackUrl = `/oauth/consent${txn ? `?txn=${encodeURIComponent(txn)}` : ""}`;
    redirect(`/auth/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-(--dark-body)">
      <ConsentScreen txn={txn || ""} />
    </div>
  );
};

export default OAuthConsentPage;
