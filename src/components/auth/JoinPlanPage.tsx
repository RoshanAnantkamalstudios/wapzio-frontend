"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { Check, Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { ROUTES } from "@/src/constants/route";
import { RegisterPage } from "./RegisterForm";

interface JoinLink {
  /** 'partner' = a reseller's onboarding link; 'plan' = a privately sold plan. */
  kind: "partner" | "plan";
  brand_name: string | null;
  brand_logo_url: string | null;
  brand_color: string | null;
  support_email: string | null;
  plan_name: string | null;
  plan_description: string | null;
  price: number | null;
  billing_cycle: string | null;
  currency_code: string | null;
  currency_symbol: string | null;
  modules: string[];
  is_full: boolean;
  // The link cannot currently produce a working account — out of seats, the
  // reseller suspended, or no package behind it. Which one is not the
  // prospect's business, so the backend sends only the flag.
  is_closed: boolean;
}

/**
 * /join/<token> — the entry point for an account that was sold, not self-served.
 *
 * Two kinds of link come through here: a reseller's onboarding link (the client
 * belongs to that partner and is billed by them) and a privately sold Wapzio
 * plan. The token is resolved before anything is shown, so a withdrawn, mistyped
 * or full link says so plainly instead of dropping the client into a sign-up
 * form that would fail at submit. After that it is the ordinary registration
 * form; OTP, business profile, login and embedded signup are unchanged.
 */
export const JoinPlanPage = ({ token }: { token: string }) => {
  const { t } = useTranslation();
  const router = useRouter();

  const [link, setLink] = useState<JoinLink | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(`/api/plan-link/${encodeURIComponent(token)}`, { cache: "no-store" });
        const json = await res.json();
        if (cancelled) return;

        if (!res.ok || !json?.success) {
          setError(json?.message || t("plan_link_invalid", "This invitation link is not valid or has been withdrawn."));
        } else {
          setLink(json.data as JoinLink);
        }
      } catch {
        if (!cancelled) setError(t("plan_link_error", "Could not read this invitation link. Please try again."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [token, t]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-50 via-white to-emerald-50 dark:bg-none dark:bg-(--page-body-bg)">
        <Loader2 className="animate-spin text-emerald-600" size={32} />
      </div>
    );
  }

  if (error || !link) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-linear-to-br from-slate-50 via-white to-emerald-50 dark:bg-none dark:bg-(--page-body-bg)">
        <div className="max-w-md w-full text-center rounded-2xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-8 shadow-sm">
          <ShieldAlert className="mx-auto mb-4 text-red-500" size={40} />
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            {t("plan_link_invalid_title", "Invitation link not valid")}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">{error}</p>
          <Button color="primary" className="px-5 rounded-md" onClick={() => router.push(ROUTES.Login)}>
            {t("back_to_login", "Back to Login")}
          </Button>
        </div>
      </div>
    );
  }

  // A dead link says so before asking for a name, an email and a password.
  // Without this the form was filled in and then refused on submit.
  if (link.kind === "partner" && (link.is_closed || link.is_full)) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-linear-to-br from-slate-50 via-white to-emerald-50 dark:bg-none dark:bg-(--page-body-bg)">
        <div className="max-w-md w-full text-center rounded-2xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-8 shadow-sm">
          <ShieldAlert className="mx-auto mb-4 text-amber-500" size={40} />
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            {t("plan_link_closed_title", "This invitation is not open right now")}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
            {t(
              "plan_link_closed_body",
              "This sign-up link is not accepting new accounts at the moment. Please contact the company that sent it to you."
            )}
          </p>
          <Button color="primary" className="px-5 rounded-md" onClick={() => router.push(ROUTES.Login)}>
            {t("back_to_login", "Back to Login")}
          </Button>
        </div>
      </div>
    );
  }

  if (started) {
    return (
      <RegisterPage
        planToken={token}
        planName={link.kind === "partner" ? link.brand_name || link.plan_name || undefined : link.plan_name || undefined}
      />
    );
  }

  // A partner's client is billed by the partner, so the backend sends no price
  // on a partner link and none is shown here.
  const showPrice = link.kind === "plan" && link.price != null;
  const priceLabel = `${link.currency_symbol || link.currency_code || ""}${link.price}`;
  const heading = link.kind === "partner" ? link.brand_name || "Your account" : link.plan_name || "Your plan";

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-linear-to-br from-slate-50 via-white to-emerald-50 dark:bg-none dark:bg-(--page-body-bg)">
      <div className="max-w-lg w-full rounded-2xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-8 shadow-sm">
        {link.brand_logo_url ? (
          // The reseller's own mark: their client signed up with them, not with
          // a brand they have never heard of.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={link.brand_logo_url} alt={link.brand_name || ""} className="h-10 w-auto object-contain mb-4" />
        ) : null}

        <div className="text-xs font-medium uppercase tracking-wide text-emerald-600 mb-2">
          {link.kind === "partner"
            ? t("join_partner_badge", "You have been invited to create your account with")
            : t("plan_link_badge", "You have been invited to")}
        </div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">{heading}</h1>
        {link.kind === "partner" && link.plan_name ? (
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{link.plan_name}</p>
        ) : null}
        {link.plan_description ? (
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{link.plan_description}</p>
        ) : null}

        {showPrice ? (
          <div className="mt-4 text-lg font-medium text-slate-900 dark:text-white">
            {priceLabel}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400"> / {link.billing_cycle}</span>
          </div>
        ) : null}

        {link.modules.length > 0 ? (
          <div className="mt-6">
            <div className="text-sm font-medium text-slate-900 dark:text-white mb-3">
              {t("plan_link_includes", "What is included")}
            </div>
            <ul className="space-y-2">
              {link.modules.map((label) => (
                <li key={label} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <Check size={16} className="text-emerald-600 mt-0.5 shrink-0" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* emerald-600, not --text-green-primary: that variable belongs to the
            admin panel and is never declared in this app, so the button had a
            transparent background with white text — present, clickable, and
            completely invisible. */}
        <Button
          color="primary"
          className="mt-8 w-full rounded-md py-5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
          onClick={() => setStarted(true)}
        >
          {t("plan_link_cta", "Create your account")}
        </Button>

        <button
          type="button"
          onClick={() => router.push(ROUTES.Login)}
          className="mt-4 w-full text-center text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
        >
          {t("already_have_account", "Already have an account? Sign in")}
        </button>

        {link.support_email ? (
          <p className="mt-4 text-center text-xs text-slate-400">
            {t("join_support_line", "Questions about your account?")}{" "}
            <a href={`mailto:${link.support_email}`} className="text-emerald-600">
              {link.support_email}
            </a>
          </p>
        ) : null}
      </div>
    </div>
  );
};

export default JoinPlanPage;
