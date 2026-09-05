"use client";

import { useSearchParams } from "next/navigation";
import ConsentScreen from "@/src/components/oauth/ConsentScreen";

const OAuthConsentPage = () => {
  const searchParams = useSearchParams();
  const txn = searchParams.get("txn") || "";

  return <ConsentScreen txn={txn} />;
};

export default OAuthConsentPage;
