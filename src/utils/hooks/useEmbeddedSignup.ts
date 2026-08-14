/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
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

// ---------------------------------------------------------------------------
// Global capture. A completed signup arrives as TWO halves through independent
// channels at the end of a popup flow that can run for many minutes: the OAuth
// code via FB.login's callback, and the FINISH postMessage carrying
// waba_id/phone_number_id. The component that launched the popup can unmount in
// between — the Apply modal closes on any outside click — which used to drop
// whichever half hadn't arrived and leave Meta connected while Wapzio never
// heard about it (WABA created on Meta, nothing stored here, tenant retries and
// burns SMS-verification attempts). Both halves therefore land in a
// sessionStorage-backed stash written by module-level listeners that survive
// unmounts, and the highest-priority mounted hook instance claims the pair —
// the connect-waba page keeps an instance alive underneath the Apply modal, so
// even a killed modal no longer loses the signup.
// ---------------------------------------------------------------------------

const STASH_KEY = "wa_es_pending";
const STASH_TTL_MS = 30 * 60 * 1000;
const PROGRESS_EVENT = "wa-es-progress";

type Stash = { code?: string; data?: any; path?: OnboardingPath; at: number };

// TTL is only enforced when claiming — merging a late half into an old stash
// must not silently drop the halves already captured.
const readStash = (enforceTtl: boolean): Stash | null => {
  try {
    const raw = sessionStorage.getItem(STASH_KEY);
    if (!raw) return null;
    const stash: Stash = JSON.parse(raw);
    if (enforceTtl && (!stash.at || Date.now() - stash.at > STASH_TTL_MS)) {
      sessionStorage.removeItem(STASH_KEY);
      return null;
    }
    return stash;
  } catch {
    return null;
  }
};

const writeStash = (patch: Partial<Stash>) => {
  const current = readStash(false) || {};
  try {
    sessionStorage.setItem(STASH_KEY, JSON.stringify({ ...current, ...patch, at: Date.now() }));
  } catch {}
};

const clearStash = () => {
  try {
    sessionStorage.removeItem(STASH_KEY);
  } catch {}
};

const notifyProgress = () => {
  try {
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  } catch {}
};

type Claimer = {
  priority: number;
  complete: (code: string, data: any, path?: OnboardingPath) => void;
};

const claimers = new Set<Claimer>();

// Hand a completed pair to exactly one mounted hook instance. With nothing
// mounted the pair stays stashed and mount-time recovery picks it up.
const settle = () => {
  const stash = readStash(true);
  if (!stash?.code || !stash?.data) return;
  let best: Claimer | null = null;
  for (const claimer of claimers) {
    if (!best || claimer.priority > best.priority) best = claimer;
  }
  if (!best) return;
  clearStash();
  best.complete(stash.code, stash.data, stash.path);
};

let listenerAttached = false;
const attachGlobalListener = () => {
  if (listenerAttached || typeof window === "undefined") return;
  listenerAttached = true;
  window.addEventListener("message", (event: MessageEvent) => {
    if (!isFacebookOrigin(event.origin)) return;
    try {
      const payload = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
      if (payload.type !== "WA_EMBEDDED_SIGNUP") return;

      if (payload.event === "FINISH" || payload.event === "FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING") {
        // The event name rides along: the backend's isCoexistenceSignup checks
        // signupData.event, and payload.data alone never carried it.
        writeStash({ data: { ...payload.data, event: payload.event } });
        settle();
        notifyProgress();
      } else if (payload.event === "FINISH_ONLY_WABA") {
        // WABA exists on Meta but no phone number was attached — the backend
        // cannot connect without one, so silence here reads as "nothing happened".
        clearStash();
        toast.error(
          "Facebook created the WhatsApp account but no phone number was added. Run Continue With Facebook again and complete the phone number step."
        );
        notifyProgress();
      } else if (payload.event === "CANCEL") {
        clearStash();
        const step = payload?.data?.current_step;
        toast.warning(
          step
            ? `Facebook signup closed early (step: ${step}). Nothing was connected — try again.`
            : "Facebook signup closed before finishing. Nothing was connected."
        );
        notifyProgress();
      }
    } catch {}
  });
};

// Signature stays POSITIONAL — existing call sites pass only onFinish and must keep
// compiling unchanged. `path` is an optional SECOND positional argument.
// DEFAULT MUST BE COEXISTENCE: a caller that omits it produces the exact same
// FB.login extras as before this change (see docs/baseline/onboarding-baseline.md).
// `priority` decides which mounted instance claims a finished signup when several
// are alive at once (Apply modal over the connect page): highest wins.
export const useEmbeddedSignup = (
  onFinish: (code: string, data: any) => void,
  path: OnboardingPath = "coexistence",
  priority: number = 1,
) => {
  const [signupInFlight, setSignupInFlight] = useState(false);
  const fbReady = useFacebookReady();
  const { setting } = useAppSelector((state) => state.setting);

  // Refs so the registered claimer always sees the latest callbacks without
  // re-registering (re-registering mid-flow would lose claim ordering). Synced in an
  // effect declared BEFORE the registration effect, so a claim settled at mount
  // already reads the current values.
  const onFinishRef = useRef(onFinish);
  const pathRef = useRef(path);

  useEffect(() => {
    onFinishRef.current = onFinish;
    pathRef.current = path;
  });

  useEffect(() => {
    attachGlobalListener();

    const claimer: Claimer = {
      priority,
      complete: (code, data, stashPath) => {
        setSignupInFlight(false);
        // The stash carries the path of the LAUNCHING instance — a claim by the
        // page instance under a dead modal must not overwrite 'migrate' with its
        // own default.
        onFinishRef.current(code, { ...data, onboarding_path: stashPath || pathRef.current });
      },
    };
    claimers.add(claimer);
    settle(); // recover a pair orphaned by an unmount

    const onProgress = () => {
      if (!readStash(false)) setSignupInFlight(false);
    };
    window.addEventListener(PROGRESS_EVENT, onProgress);
    return () => {
      claimers.delete(claimer);
      window.removeEventListener(PROGRESS_EVENT, onProgress);
    };
  }, [priority]);

  const startSignup = useCallback(() => {
    if (!fbReady || !window.FB) return;

    // Stale halves from an abandoned run must not pollute this one.
    clearStash();
    writeStash({ path });
    setSignupInFlight(true);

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
          writeStash({ code: res.authResponse.code });
          settle();
          notifyProgress();
        } else {
          // Popup closed without completing OAuth — release the in-flight lock.
          clearStash();
          notifyProgress();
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

  return { startSignup, fbReady, signupInFlight };
};
