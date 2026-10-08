/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useStopImpersonationMutation } from "@/src/redux/api/impersonationApi";
import { signOut, useSession } from "next-auth/react";
import { toast } from "sonner";
import { XCircle } from "lucide-react";
import { Button } from "@/src/elements/ui/button";

/**
 * Says, on every screen, that this account is being driven by somebody else.
 *
 * Two journeys land here and they are not the same thing, so they do not get
 * the same words:
 *
 * - Wapzio support looking at a tenant. Read-only, and the banner has always
 *   said so.
 * - A reseller inside one of their own clients' accounts. They can change
 *   things — that is the point, they are setting the client up — so promising
 *   the client "actions are limited" would be a lie. What is true is who is in
 *   the room and that it is on the record.
 *
 * Leaving differs too. Support is handed a fresh admin token and bounced
 * through the admin panel's restore-session page; a reseller's own panel
 * session was never disturbed, so they are simply sent back to it.
 */
const PARTNER_TO_CLIENT = "partner_to_client";

export default function ImpersonationBanner() {
  const { data: session }: any = useSession();
  const [stopImpersonation, { isLoading }] = useStopImpersonationMutation();
  const [leaving, setLeaving] = useState(false);

  const isImpersonated = session?.isImpersonated;
  const kind = session?.impersonationKind as string | undefined;
  const actorName = session?.impersonationActor?.name as string | undefined;
  const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3001";

  if (!isImpersonated) return null;

  const byPartner = kind === PARTNER_TO_CLIENT;

  const handleStop = async () => {
    setLeaving(true);
    try {
      const result: any = await stopImpersonation().unwrap();
      await signOut({ redirect: false });

      /*
       * The portal journeys answer with a return address instead of a token,
       * because the person leaving still holds a live session on the surface
       * they are going back to. Only the original admin→tenant flow mints one.
       */
      const returnUrl = result?.data?.return_url;
      if (returnUrl) {
        window.location.href = returnUrl;
        return;
      }

      toast.success("Impersonation stopped");
      window.location.href = `${adminUrl}/auth/restore-session?token=${result.token}&type=impersonation`;
    } catch (err: any) {
      setLeaving(false);
      toast.error(err?.data?.message || "Failed to stop impersonation");
    }
  };

  const busy = isLoading || leaving;

  return (
    <div className="bg-amber-400 dark:bg-amber-500 py-1.5 px-4 flex items-center justify-between gap-3 text-black font-medium text-sm z-[500] shadow-md">
      <div className="flex items-center gap-2">
        <span className="flex h-2 w-2 shrink-0 rounded-full bg-red-600 animate-pulse"></span>
        <p>
          {byPartner
            ? `${actorName || "Your Wapzio provider"} is signed in to this account to set it up for you. Everything done here is recorded.`
            : "You are strictly impersonating a user. Actions are limited."}
        </p>
      </div>
      <Button
        onClick={handleStop}
        disabled={busy}
        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-md text-xs font-bold transition-all active:scale-95 disabled:opacity-50 flex items-center gap-1.5 shrink-0"
      >
        <XCircle className="w-3.5 h-3.5" />
        {busy ? (byPartner ? "Leaving..." : "Stopping...") : byPartner ? "Leave" : "Stop"}
      </Button>
    </div>
  );
}
