"use client";

import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { getUrlWithBasePath } from "@/src/utils";
import { ROUTES } from "@/src/constants";
import { INSTAGRAM_AUTH_RESULT_KEY } from "@/src/utils/hooks/useInstagramLogin";

let isDispatched = false;

export default function InstagramCallback() {
  useEffect(() => {
    if (isDispatched) return;
    isDispatched = true;

    // Get URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get("code");
    const state = urlParams.get("state");
    const error = urlParams.get("error");
    const error_reason = urlParams.get("error_reason");

    if (window.opener) {
      // Same origin as the opener (the backend redirects here on FRONTEND_URL),
      // so target it explicitly instead of handing the authorization code to
      // whatever page happens to be listening.
      const appOrigin = window.location.origin;

      if (code) {
        // Send the authorization code back to the parent window
        window.opener.postMessage(
          {
            type: "INSTAGRAM_AUTH_SUCCESS",
            payload: { code, state },
          },
          appOrigin
        );
      } else if (error) {
        window.opener.postMessage(
          {
            type: "INSTAGRAM_AUTH_ERROR",
            payload: { error, error_reason },
          },
          appOrigin
        );
      }

      // Close this popup after a short delay to ensure message was sent
      setTimeout(() => {
        window.close();
      }, 500);
    } else {
      // No opener: Meta's COOP header severs it, and mobile/in-app browsers run
      // the whole flow in one tab.
      //
      // Same-origin storage is the one channel left to a popup whose opener was
      // severed — the tab that started the flow hears the `storage` event. Write
      // the result, then close. Without this the popup navigated itself to the
      // connect page and the user was left staring at the whole app rendered in
      // a 600x700 window while the real tab sat there untouched.
      try {
        localStorage.setItem(
          INSTAGRAM_AUTH_RESULT_KEY,
          JSON.stringify({ code, state, error, error_reason, ts: Date.now() })
        );
      } catch {
        // Storage can be blocked (private mode, third-party restrictions); the
        // redirect below still gets the user through.
      }

      window.close();

      // close() is a no-op for a window the script did not open, which is the
      // single-tab mobile flow — fall through to the redirect there. This used
      // to point at /connect_channel, a route that stopped existing when the hub
      // was split into per-channel pages, so every non-popup login dead-ended on
      // a 404 with a valid code in the address bar.
      const target = code
        ? `${ROUTES.InstagramConnect}?ig_code=${encodeURIComponent(code)}&state=${encodeURIComponent(state || "")}`
        : `${ROUTES.InstagramConnect}?ig_error=true`;
      setTimeout(() => {
        if (!window.closed) window.location.href = getUrlWithBasePath(target);
      }, 400);
    }
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
      <Loader2 className="w-10 h-10 animate-spin text-pink-600 mb-4" />
      <h2 className="text-lg font-semibold text-slate-700">Connecting to Instagram...</h2>
      <p className="text-sm text-slate-500">Please wait while we finalize the connection. This window will close automatically.</p>
    </div>
  );
}

