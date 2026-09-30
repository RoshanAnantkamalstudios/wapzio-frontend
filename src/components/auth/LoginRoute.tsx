"use client";
import { LoginPage } from "@/src/components/auth/LoginForm";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

/**
 * The client half of /auth/login. Split out of the route so page.tsx can be a
 * server component and export generateMetadata — a "use client" page cannot,
 * which is why the route shipped with no canonical. Behaviour is unchanged.
 */
// Only ever forwarded to the workspace picker, never used as a generic open
// redirect — matches the check in LoginForm.tsx and workspace/page.tsx.
const isSafeCallbackUrl = (url: string | null): url is string => !!url && url.startsWith("/oauth/consent");

const LoginRoute = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  useEffect(() => {
    if (status === "authenticated" && session) {
      // Landed here already signed in (e.g. an assistant reopened the OAuth consent
      // link in a session that's still valid) — go straight back to it instead of
      // dropping the pending request on the workspace picker.
      router.replace(isSafeCallbackUrl(callbackUrl) ? callbackUrl : "/workspace");
    }
  }, [session, status, router, callbackUrl]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-100 via-white to-emerald-50">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (status === "authenticated") {
    return null;
  }

  return <LoginPage />;
};

export default LoginRoute;
