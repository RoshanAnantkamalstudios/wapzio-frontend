"use client";
import Link from "next/link";
import { ROUTES } from "@/src/constants";
import { useAppSelector } from "@/src/redux/hooks"; 
import { COOKIE_PREFERENCES_EVENT } from "@/src/data/shared";

// Shared between the landing footer and the auth screens. These pages are intentionally
// reachable without a session — payment gateways and app stores both require the policy and
// account-deletion pages to be publicly linked, so a signed-out visitor must be able to find them.
// They sit outside the signed-in layouts, so nothing gates them on a session.
export const LEGAL_LINKS = [
  { href: ROUTES.Terms, label: "Terms and Conditions" },
  { href: ROUTES.Privacy, label: "Privacy" },
  { href: ROUTES.Refund, label: "Refund" },
  { href: ROUTES.Cookies, label: "Cookies" },
  // Rule 3(2) of the IT (Intermediary Guidelines) Rules, 2021 requires the
  // Grievance Officer to be *published*, and publishing is a condition of the
  // s.79 safe harbour — so this link is not optional decoration.
  { href: ROUTES.GrievanceRedressal, label: "Grievance Redressal" },
  { href: ROUTES.DataRequest, label: "Your Data Rights" },
  { href: ROUTES.SubProcessors, label: "Sub-processors" },
  { href: ROUTES.DeleteAccount, label: "Delete Account" },
];

type Tone = "dark" | "light";

const TONE_CLASSES: Record<Tone, { link: string; divider: string }> = {
  // on the dark landing footer
  dark: { link: "text-white/50 hover:text-primary", divider: "text-white/20" },
  // on the light auth screens
  light: {
    link: "text-slate-500 dark:text-gray-400 hover:text-primary",
    divider: "text-slate-300 dark:text-gray-600",
  },
};

const LegalLinks = ({
  tone = "dark",
  separator = "pipe",
  className = "",
}: {
  tone?: Tone;
  /**
   * "pipe" keeps the "A | B | C" run used on the auth screens. "none" drops the
   * dividers so the caller can space the links out instead — nine pipe-separated
   * items read as a wall of text in the landing footer's bottom bar.
   */
  separator?: "pipe" | "none";
  className?: string;
}) => {
  const classes = TONE_CLASSES[tone];
  const showDividers = separator === "pipe";
  const cookieEnabled = useAppSelector((state) => state.setting.cookie_enabled);
  const itemCount = LEGAL_LINKS.length + (cookieEnabled ? 1 : 0);

  return (
    <div className={`flex flex-wrap items-center gap-x-1 gap-y-2 ${className}`}>
      {/* Each link and its trailing divider are one inline-flex unit (default
          nowrap) so a line break can never fall between them — a lone "|" with
          nothing after it was the giveaway that this used to wrap mid-pair. */}
      {LEGAL_LINKS.map((link, index) => (
        <span key={link.href} className={`inline-flex items-center gap-3 ${showDividers ? "pr-2" : ""}`}>
          <Link
            href={link.href}
            className={`text-sm transition-colors whitespace-nowrap ${classes.link}`}
          >
            {link.label}
          </Link>
          {showDividers && index < itemCount - 1 && <span className={classes.divider}>|</span>}
        </span>
      ))}
      {/* Reopens the cookie preferences dialog (CookieConsent.tsx, mounted
          globally in layout.tsx) — a button, not a link, since there is no
          separate page for it. Hidden when the admin has cookie consent off. */}
      {cookieEnabled && (
        <span className={`inline-flex items-center gap-3 ${showDividers ? "pr-2" : ""}`}>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(COOKIE_PREFERENCES_EVENT))}
            className={`text-sm transition-colors whitespace-nowrap cursor-pointer ${classes.link}`}
          >
            Cookie Preferences
          </button>
        </span>
      )}
    </div>
  );
};

export default LegalLinks;
