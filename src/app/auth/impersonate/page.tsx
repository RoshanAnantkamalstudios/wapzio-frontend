"use client";

import { signIn, signOut } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { ROUTES } from "@/src/constants";
import { useAppDispatch } from "@/src/redux/hooks";
import { setLogout } from "@/src/redux/reducers/authSlice";
import { clearWorkspace } from "@/src/redux/reducers/workspaceSlice";
import { resetChatState } from "@/src/redux/reducers/messenger/chatSlice";
import { getUrlWithBasePath } from "@/src/utils";

/*
 * Never cache this page.
 *
 * Next prerendered it and served it back with `s-maxage=31536000` — a year —
 * so the route cache kept answering with a build-old document that survived
 * every deploy and every pm2 restart. The symptom was a sign-up form that would
 * not change no matter how many times it was correctly rebuilt and shipped;
 * only a query string, which makes a different cache key, showed the new page.
 *
 * An auth form is the last thing that should be a year-cached static document:
 * it carries CSRF-adjacent state, reCAPTCHA, and whatever the admin last
 * configured on the auth-page setup screen.
 */
export const dynamic = "force-dynamic";


function ImpersonateHandler() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  /*
   * A reseller opening a client's account arrives with a ticket, not a token.
   *
   * The partner panel is a different origin, so something has to travel in the
   * URL — and a session token in a query string lands in browser history and in
   * the referrer of the next request this page makes. A ticket is random, good
   * for ninety seconds, and spent the first time it is redeemed.
   *
   * The `token` form is kept because the admin panel's own two journeys still
   * use it and work.
   */
  const ticket = searchParams.get("ticket");
  const type = searchParams.get("type");
  const [error, setError] = useState<string | null>(null);

  const isSelfTenant = type === "self-tenant";
  const modeName = isSelfTenant ? "Self-Tenant Mode" : "Impersonation";

  useEffect(() => {
    if (!token && !ticket) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError(`No ${modeName.toLowerCase()} token found`);
      toast.error(`Invalid ${modeName.toLowerCase()} request`);
      router.push(ROUTES.Login);
      return;
    }

    const handleImpersonation = async () => {
      try {
        // 0. Trade the one-time ticket for the session behind it, if that is
        //    how we arrived. Fails closed: a spent or stale ticket must not
        //    fall through to "no token" and look like a different problem.
        let sessionToken = token;
        if (!sessionToken && ticket) {
          const res = await fetch("/api/impersonation/redeem", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ticket }),
          });
          const payload = await res.json();
          sessionToken = payload?.token || payload?.data?.token || null;
          if (!res.ok || !sessionToken) {
            setError(payload?.message || "This link has already been used or has expired.");
            toast.error("That link is no longer valid");
            router.push(ROUTES.Login);
            return;
          }
        }

        // 1. Clear Local Storage
        if (typeof window !== "undefined") {
          localStorage.removeItem("selectedChat");
          localStorage.removeItem("selectedPhoneNumberId");
          localStorage.removeItem("app_settings");
          localStorage.removeItem("selectedWorkspace");
          localStorage.removeItem("selected_language");
        }

        // 2. Clear Redux State
        dispatch(setLogout());
        dispatch(clearWorkspace());
        dispatch(resetChatState());

        // 3. Clear old session if it exists
        await signOut({ redirect: false });

        const result = await signIn("impersonation", {
          token: sessionToken,
          redirect: false,
        });

        if (result?.error) {
          setError(result.error);
          toast.error(`${modeName} failed: ` + result.error);
          router.push(ROUTES.Login);
        } else {
          toast.success(`${modeName} started successfully`);
          /*
           * Land where logging in lands, not on the dashboard.
           *
           * This used to go straight to /dashboard and it half-worked by luck.
           * Step 1 above clears `selectedWorkspace`, and RoleGuard skips the
           * permissions request entirely while no workspace is selected — so
           * the dashboard was judged against an empty permission set, refused
           * for want of `view.dashboard`, and getFirstAvailableRoute() handed
           * back the first menu entry that needs no permission at all. That is
           * /user_guide. A reseller opening a client's account watched it bounce
           * to the user guide and sit on the splash; a client with no workspace
           * yet — every freshly created one — never got past it.
           *
           * LoginForm sends people to /workspace for exactly this reason: it is
           * the one screen that works before a workspace exists, it picks the
           * only workspace when there is one, and it offers to create the first
           * when there is none. Impersonation needs all three.
           */
          window.location.href = getUrlWithBasePath(ROUTES.Workspace);
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        console.error(`${modeName} error:`, err);
        setError("An unexpected error occurred");
        toast.error(`Failed to start ${modeName.toLowerCase()}`);
        router.push(ROUTES.Login);
      }
    };

    handleImpersonation();
  }, [token, ticket, router, dispatch, isSelfTenant, modeName]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
      <div className="text-center">
        <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{error ? `${modeName} Failed` : `Starting ${modeName}...`}</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">{error || "Please wait while we set up your session"}</p>
      </div>
    </div>
  );
}

// useSearchParams() opts a client component out of prerendering unless it sits
// inside a Suspense boundary. Nothing here noticed while the root layout read the
// session and forced every route to render per request; now that the app
// prerenders again, the boundary is required or the build fails on this route.
// The fallback is the same spinner the handler shows on its first pass.
export default function ImpersonatePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
          <div className="text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Starting...</h1>
          </div>
        </div>
      }
    >
      <ImpersonateHandler />
    </Suspense>
  );
}
