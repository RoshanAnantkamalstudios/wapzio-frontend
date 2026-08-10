/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Google reCAPTCHA v3 — script loader + token fetch.
 *
 * Enabled only when NEXT_PUBLIC_RECAPTCHA_SITE_KEY is set at build time.
 * When it isn't, getRecaptchaToken resolves to null and the payload simply
 * omits the token — the backend fails open unless its secret is configured,
 * so the two keys must be deployed together.
 */

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

let scriptPromise: Promise<void> | null = null;

const loadScript = (): Promise<void> => {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<void>((resolve, reject) => {
    if ((window as any).grecaptcha) return resolve();
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${SITE_KEY}`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null; // allow retry on next submit
      reject(new Error("Failed to load reCAPTCHA"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
};

/**
 * Get a fresh v3 token for the given action ("login" | "register" |
 * "forgot_password" — must match what the backend expects). Never throws:
 * a load/execute failure returns null and the backend decides (it fails
 * closed on a missing token when enforcement is on, which is the safe side).
 */
export const getRecaptchaToken = async (action: string): Promise<string | null> => {
  if (!SITE_KEY) return null;
  try {
    await loadScript();
    const grecaptcha = (window as any).grecaptcha;
    await new Promise<void>((resolve) => grecaptcha.ready(resolve));
    return await grecaptcha.execute(SITE_KEY, { action });
  } catch (e) {
    console.error("reCAPTCHA token fetch failed:", e);
    return null;
  }
};
