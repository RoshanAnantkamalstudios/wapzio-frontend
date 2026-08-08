/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useState } from "react";
import { useAppSelector } from "@/src/redux/hooks";
import { useFacebookReady } from "@/src/app/FacebookSDKProvider";

export type OnboardingPath = "coexistence" | "new" | "migrate";

// postMessage sender check. Exact hostname parse — the old substring test
// (`origin.includes("facebook")`) accepted facebook.attacker.com. Suffix match on
// .facebook.com keeps locale subdomains (web., www., xx-xx.) working.
const isFacebookOrigin = (origin: string): boolean => {
  try {
    const { protocol, hostname } = new URL(origin);
    if (protocol !== "https:") return false;
    return hostname === "facebook.com" || hostname.endsWith(".facebook.com");
  } catch {
    return false;
  }
};

// Signature stays POSITIONAL — existing call sites pass only onFinish and must keep
// compiling unchanged. `path` is an optional SECOND positional argument.
// DEFAULT MUST BE COEXISTENCE: a caller that omits it produces the exact same
// FB.login extras as before this change (see docs/baseline/onboarding-baseline.md).
export const useEmbeddedSignup = (
  onFinish: (code: string, data: any) => void,
  path: OnboardingPath = "coexistence",
) => {
  const [authCode, setAuthCode] = useState<string | null>(null);
  const [signupData, setSignupData] = useState<any>(null);
  const fbReady = useFacebookReady();
  const { setting } = useAppSelector((state) => state.setting);

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (!isFacebookOrigin(event.origin)) return;

      try {
        const payload = typeof event.data === "string" ? JSON.parse(event.data) : event.data;

        if (
          payload.type === "WA_EMBEDDED_SIGNUP" &&
          (payload.event === "FINISH" || payload.event === "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING")
        ) {
          setSignupData(payload.data);
        }
      } catch {}
    };

    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  useEffect(() => {
    if (authCode && signupData) {
      onFinish(authCode, { ...signupData, onboarding_path: path });
      setAuthCode(null);
      setSignupData(null);
    }
  }, [authCode, signupData, onFinish, path]);

  const startSignup = useCallback(() => {
    if (!fbReady || !window.FB) return;

    const extras: Record<string, unknown> = {
      setup: {},
      sessionInfoVersion: 3,
    };

    // Coexistence is the ONLY path that sends featureType. 'new' and 'migrate' must
    // OMIT it entirely — Meta refuses to migrate a number already live on the
    // WhatsApp Business API through the coexistence variant, so sending it is what
    // made BSP migration invisible.
    if (path === "coexistence") {
      extras.featureType = "whatsapp_business_app_onboarding";
    }

    window.FB.login(
      (res: any) => {
        if (res.authResponse?.code) {
          setAuthCode(res.authResponse.code);
        }
      },
      {
        config_id: setting?.configuration_id,
        response_type: "code",
        override_default_response_type: true,
        extras,
      }
    );
  }, [fbReady, setting?.configuration_id, path]);

  return { startSignup, fbReady };
};
