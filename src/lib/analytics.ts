/**
 * dataLayer helpers for Google Tag Manager (container GTM-58XX663S).
 *
 * Nothing here talks to Google directly — each call just pushes an object onto
 * window.dataLayer. The GTM container decides what to do with it, so a new
 * report can be built in the GTM UI without another deploy. Until a matching
 * trigger + tag exists in the container, these pushes are recorded but inert.
 *
 * Deliberately no email, phone or name in any payload: Google's terms forbid
 * sending personally identifiable information to Analytics. The opaque user id
 * is the identifier, which is what GA4's User-ID feature expects anyway.
 */

type DataLayerEvent = Record<string, unknown> & { event: string };

declare global {
  interface Window {
    dataLayer?: DataLayerEvent[];
  }
}

/**
 * Safe on the server and before GTM has loaded: the array is created by
 * whoever gets there first, and GTM replays anything already queued.
 */
export function pushToDataLayer(payload: DataLayerEvent): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

type LoginPayload = {
  /** How the session was established, e.g. "credentials", "otp", "google". */
  method: string;
  /** Account type that signed in — "user" or "agent". */
  role?: string;
  /** Opaque account id. Enables per-person counts via GA4's User-ID. */
  userId?: string;
};

/**
 * Fires on every *successful* login, which is what makes "how many times did
 * someone sign in" answerable — GA4 has no built-in notion of a login, so the
 * app has to say so explicitly. "login" is a GA4 recommended event name, so
 * the report wiring in GA understands it without custom definitions.
 */
export function trackLogin({ method, role, userId }: LoginPayload): void {
  pushToDataLayer({
    event: "login",
    login_method: method,
    ...(role ? { user_role: role } : {}),
    ...(userId ? { user_id: userId } : {}),
  });
}

/** Mirror of trackLogin for sign-out, so session length is measurable. */
export function trackLogout(): void {
  pushToDataLayer({ event: "logout" });
}
