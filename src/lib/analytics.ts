/**
 * dataLayer helpers for Google Tag Manager (container GTM-5HK2PQ4P).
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

type SignUpPayload = {
  /** How the account was created, e.g. "credentials", "otp", "google". */
  method: string;
  /** Role of the new user. */
  role?: string;
  /** Opaque account id. */
  userId?: string;
};

/**
 * GA4 recommended "sign_up" event. Fires on every successful user registration.
 */
export function trackSignUp({ method, role, userId }: SignUpPayload): void {
  pushToDataLayer({
    event: "sign_up",
    method,
    ...(role ? { user_role: role } : {}),
    ...(userId ? { user_id: userId } : {}),
  });
}

export type FormEventBasePayload = {
  /** Unique programmatic ID of the form, e.g. "contact_inquiry_form". */
  form_id: string;
  /** Human-readable name of the form, e.g. "Contact Inquiry Form". */
  form_name: string;
  /** Optional form destination/action URL or endpoint. */
  form_destination?: string;
};

export type FormStartPayload = FormEventBasePayload & {
  /** Name of the first input field the user focused or interacted with. */
  first_field?: string;
};

export type FormSubmitPayload = FormEventBasePayload & {
  /** Optional additional parameters like lead_type, category, etc. (NO PII). */
  [key: string]: unknown;
};

export type FormErrorPayload = FormEventBasePayload & {
  /** The error message or validation summary. */
  error_message: string;
  /** The specific input field that caused the validation failure, if known. */
  error_field?: string;
};

/**
 * Fires when a form is viewed / mounted in the DOM.
 */
export function trackFormView({
  form_id,
  form_name,
  form_destination,
}: FormEventBasePayload): void {
  pushToDataLayer({
    event: "form_view",
    form_id,
    form_name,
    ...(form_destination ? { form_destination } : {}),
  });
}

/**
 * Fires when the user first starts interacting with / typing in the form.
 */
export function trackFormStart({
  form_id,
  form_name,
  first_field,
  form_destination,
}: FormStartPayload): void {
  pushToDataLayer({
    event: "form_start",
    form_id,
    form_name,
    ...(first_field ? { first_field } : {}),
    ...(form_destination ? { form_destination } : {}),
  });
}

/**
 * Fires on successful form submission (e.g. lead inquiries, newsletter, feedback).
 * Also maps to standard GA4 "generate_lead" if applicable.
 */
export function trackFormSubmit(payload: FormSubmitPayload): void {
  const { form_id, form_name, form_destination, ...rest } = payload;
  pushToDataLayer({
    event: "form_submit",
    form_id,
    form_name,
    ...(form_destination ? { form_destination } : {}),
    ...rest,
  });
}

/**
 * Fires when form validation fails or an error is encountered during submission.
 */
export function trackFormError({
  form_id,
  form_name,
  error_message,
  error_field,
}: FormErrorPayload): void {
  pushToDataLayer({
    event: "form_error",
    form_id,
    form_name,
    error_message,
    ...(error_field ? { error_field } : {}),
  });
}
