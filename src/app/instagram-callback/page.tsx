"use client";

import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { getUrlWithBasePath } from "@/src/utils";
import { ROUTES } from "@/src/constants";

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
      // the whole flow in one tab. Hand the result to the Instagram connect
      // page, which consumes ig_code via useInstagramLogin. This used to point
      // at /connect_channel — a route that stopped existing when the hub was
      // split into per-channel pages, so every non-popup login dead-ended on a
      // 404 with a valid code in the address bar.
      const target = code
        ? `${ROUTES.InstagramConnect}?ig_code=${encodeURIComponent(code)}&state=${encodeURIComponent(state || "")}`
        : `${ROUTES.InstagramConnect}?ig_error=true`;
      window.location.href = getUrlWithBasePath(target);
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

