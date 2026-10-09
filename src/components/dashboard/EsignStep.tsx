"use client";

import { Button } from "@/src/elements/ui/button";
import { useClaimEsignMutation, useStartEsignMutation } from "@/src/redux/api/esignApi";
import { useAppSelector } from "@/src/redux/hooks";
import { CheckCircle2, FileSignature, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface EsignStepProps {
  /** True once the server says a signature is on file for this account. */
  signed: boolean;
  /**
   * The earlier steps are not finished yet.
   *
   * Signing is gated on apply + agreement, and the button has to say the same
   * thing the gate does. Every press opens a transaction the TSP BILLS US for,
   * capped at five an hour per email, and signing an agreement nobody has
   * accepted yet is the wrong order of events — which is the entire reason the
   * step sits where it does.
   */
  locked: boolean;
  /** Flips the stepper's Plan step open without waiting for the profile refetch. */
  onSigned: () => void;
}

/*
 * How patient the return leg is.
 *
 * The certifying authority finishes the cryptography and only THEN assembles
 * the signed PDF, so a client who genuinely completed the Aadhaar step can get
 * back here before the document exists. A single check would call that a
 * failure — which is exactly what happened on the first live run of the old
 * sign-up version. Roughly half a minute, backing off rather than hammering.
 */
const RETRY_DELAYS_MS = [0, 2000, 3000, 5000, 8000, 12000];

/**
 * Onboarding step 4 — Aadhaar eSign of the platform agreement.
 *
 * The signing itself happens on the certifying authority's portal, between two
 * redirects, so everything this component does is either "send them there" or
 * "work out what happened when they came back". Nothing in the browser survives
 * that round trip, and nothing in the browser is trusted on the way back: the
 * transaction id is handed to the server, which fetches the signed document
 * from the TSP before it agrees that anything was signed.
 */
const EsignStep = ({ signed, locked, onSigned }: EsignStepProps) => {
  const { t } = useTranslation();
  const { user } = useAppSelector((state) => state.auth);

  const [startEsign, { isLoading: starting }] = useStartEsignMutation();
  const [claimEsign] = useClaimEsignMutation();

  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // One claim attempt per arrival. Without this, React's development double-mount
  // fires two polls at the same transaction and the second reports the signature
  // as already spent — on the account that just spent it.
  const claimed = useRef<string | null>(null);

  /*
   * The success callback, held still.
   *
   * The parent hands this down as a fresh arrow on every render. Listing it as
   * a dependency below would therefore re-run the effect on every render, and
   * the cleanup would set `cancelled` on a poll that is mid-flight — the
   * signature would be confirmed by the certifying authority and then dropped
   * on the floor by our own re-render. A ref keeps the latest callback without
   * making the effect depend on its identity.
   */
  const onSignedRef = useRef(onSigned);
  useEffect(() => {
    onSignedRef.current = onSigned;
  }, [onSigned]);

  /*
   * The return leg.
   *
   * The transaction id is in the URL because our own server put it in the
   * callback it gave the TSP, rather than relying on the TSP to append one.
   * It is removed from the address bar as soon as it has been read, so a
   * refresh does not re-run a finished claim.
   */
  useEffect(() => {
    if (typeof window === "undefined" || signed) return;

    const params = new URLSearchParams(window.location.search);
    const txn = params.get("esign_txn");
    if (!txn || claimed.current === txn) return;
    claimed.current = txn;

    params.delete("esign_txn");
    const rest = params.toString();
    window.history.replaceState({}, "", window.location.pathname + (rest ? `?${rest}` : ""));

    let cancelled = false;
    setConfirming(true);
    setError(null);

    (async () => {
      for (let attempt = 0; attempt < RETRY_DELAYS_MS.length; attempt += 1) {
        if (cancelled) return;
        if (RETRY_DELAYS_MS[attempt]) {
          await new Promise((r) => setTimeout(r, RETRY_DELAYS_MS[attempt]));
        }
        if (cancelled) return;

        try {
          const res = await claimEsign({ txn }).unwrap();
          if (cancelled) return;
          if (res?.data?.signed) {
            setConfirming(false);
            onSignedRef.current();
            toast.success(t("esign_recorded", "Agreement signed. You can now choose your plan."));
            return;
          }
        } catch (err: unknown) {
          const body = (err as { data?: { message?: string; pending?: boolean } })?.data;
          // "Not assembled yet" is the expected answer for the first few seconds
          // and must not end the loop. Anything else is a real refusal — a
          // signature spent on another account, or a different signatory — and
          // retrying it just repeats the same rejection more slowly.
          if (body && body.pending !== true) {
            if (cancelled) return;
            setConfirming(false);
            setError(body.message || t("esign_claim_failed", "We could not record that signature."));
            return;
          }
        }
      }

      if (cancelled) return;
      setConfirming(false);
      setError(
        t(
          "esign_not_confirmed",
          "We could not confirm your signature yet. If you completed the Aadhaar step, wait a moment and reload this page."
        )
      );
    })();

    return () => {
      cancelled = true;
    };
    // `signed` and `t` are deliberately absent too: this must run once, on the
    // arrival that carries a transaction id, and re-running it mid-poll is the
    // one thing that breaks it. The guards above handle a genuine second arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claimEsign]);

  /**
   * Opens the transaction and leaves for the certifying authority's portal.
   *
   * The name and email come from the account, not from a form: the signature
   * has to belong to the person who is signed in, and the server refuses one
   * made under any other address.
   */
  const handleSign = useCallback(async () => {
    if (locked) return;
    setError(null);
    try {
      const res = await startEsign({
        name: user?.name,
        email: user?.email,
        phone: user?.phone,
        country: user?.country,
        country_code: user?.country_code,
      }).unwrap();

      if (res?.data?.redirect_url) {
        // A full navigation, not a router push: the destination is another origin.
        window.location.href = res.data.redirect_url;
        return;
      }
      setError(t("esign_no_link", "The signing service did not return a link. Please try again."));
    } catch (err: unknown) {
      const detail = (err as { data?: { message?: string } })?.data?.message;
      setError(detail || t("esign_start_failed", "Could not start the signing process. Please try again."));
    }
  }, [locked, startEsign, t, user]);

  if (signed) {
    return (
      <div className="mt-3.5 flex items-start gap-3 p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/5 border border-emerald-200 dark:border-emerald-500/20">
        <ShieldCheck size={18} className="text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
            {t("esign_done_title", "Agreement signed")}
          </p>
          <p className="text-xs text-emerald-700/80 dark:text-emerald-400/80 mt-0.5 leading-relaxed">
            {t("esign_done_body", "Your Aadhaar signature is on file. The plan step is unlocked.")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-3.5 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4 shadow-xs">
      <div className="space-y-1.5">
        <h5 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 text-sm">
          <FileSignature size={16} className="text-primary" />
          {t("esign_card_title", "Sign the agreement with Aadhaar")}
        </h5>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {t(
            "esign_card_body",
            "You will be taken to our certifying authority to sign with an Aadhaar OTP, then brought straight back here. Your Aadhaar number is entered on their page and never reaches Wapzio."
          )}
        </p>
      </div>

      <ul className="space-y-1.5">
        {[
          t("esign_point_1", "Takes about a minute — one OTP on your Aadhaar-linked number."),
          t("esign_point_2", "Signed as {{email}}, the address on this account.", { email: user?.email || "" }),
          t("esign_point_3", "Required before a plan can be activated or paid for."),
        ].map((line) => (
          <li key={line} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
            <CheckCircle2 size={13} className="text-primary shrink-0 mt-0.5" />
            <span>{line}</span>
          </li>
        ))}
      </ul>

      <Button
        onClick={handleSign}
        disabled={locked || starting || confirming}
        className="h-10 px-5 text-white font-bold text-xs rounded-lg bg-primary hover:bg-primary/90 active:scale-95 shadow-md flex items-center gap-1.5 disabled:opacity-60"
      >
        {starting || confirming ? (
          <>
            <span className="w-3.5 h-3.5 border border-white/30 border-t-white rounded-full animate-spin" />
            {confirming
              ? t("esign_confirming", "Confirming your signature…")
              : t("esign_opening", "Opening the signing page…")}
          </>
        ) : (
          <>
            <FileSignature size={14} />
            {t("esign_button", "eSign with Aadhaar")}
          </>
        )}
      </Button>

      {locked && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {t("esign_locked", "Finish the steps above first — signing opens once your WhatsApp Business API is connected and the agreement is accepted.")}
        </p>
      )}

      {error && <p className="text-xs text-red-600 leading-relaxed">{error}</p>}
    </div>
  );
};

export default EsignStep;
