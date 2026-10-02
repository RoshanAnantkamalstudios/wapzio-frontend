"use client";

import { Checkbox } from "@/src/elements/ui/checkbox";
import { ConsentRequirements } from "@/src/types/auth";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export interface ConsentValues {
  privacy_policy: boolean;
  terms: boolean;
  data_use: boolean;
  /*
   * DPDP s.9. A separate box from the rest on purpose: the others are permissions
   * to process, this is a statement of eligibility, and folding it into "I accept
   * the Terms" would mean nobody was ever actually asked.
   */
  age_confirmation: boolean;
  marketing: boolean;
}

interface ConsentSectionProps {
  /*
   * One combined tick against a single signed document, instead of three.
   *
   * When the sign-up is backed by an eSign, the client signs ONE PDF that
   * contains the Terms, the Privacy Policy and the data-use notice. Asking them
   * to tick each separately and then sign the combined document would be asking
   * the same question twice in two different shapes.
   *
   * The three consents are still RECORDED separately — the tick sets all three,
   * so the ledger keeps a row per document and nothing about the evidence gets
   * coarser. Only the screen gets simpler.
   */
  esignMode?: boolean;
  /** The combined PDF the client is about to sign. */
  documentUrl?: string;
  requirements?: ConsentRequirements;
  values: ConsentValues;
  onChange: (key: keyof ConsentValues, value: boolean) => void;
  /** Privacy line prefix from admin settings, when configured */
  privacyPrefix?: string;
  disabled?: boolean;
}

// 07 TASK 4.1 — fire-and-forget, never blocks the link opening. This is the
// only place that answers "did anyone actually see this document," since most
// visitors who open it never complete signup and so leave no other trace.
const logDocumentViewed = (documentKey: string) => {
  try {
    fetch("/api/auth/document-viewed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document_key: documentKey, source_screen: "signup" }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Telemetry only — never let this affect the signup flow.
  }
};

const DocLink = ({ href, label, documentKey }: { href: string; label: string; documentKey: string }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    onClick={(e) => {
      e.stopPropagation();
      logDocumentViewed(documentKey);
    }}
    className="text-primary! hover:text-emerald-700 font-semibold underline transition-colors"
  >
    {label}
  </a>
);

/**
 * The API hands back /page/<slug>, which only resolves if a CMS Page row exists
 * for that slug. These documents have dedicated top-level routes, so link
 * straight to those instead.
 */
const docHref = (slug: string | undefined, fallbackSlug: string) => `/${slug || fallbackSlug}`;

/**
 * Sign-up consent block: the two documents the user must accept, an expandable
 * plain-language summary of what we collect and why, and an optional marketing tick.
 * Wording and versions come from the backend so what is shown matches what is stored.
 */
export const ConsentSection = ({ requirements, values, onChange, privacyPrefix, disabled, esignMode = false, documentUrl }: ConsentSectionProps) => {
  const { t } = useTranslation();
  const [showDetails, setShowDetails] = useState(false);

  const privacyDoc = requirements?.documents?.privacy_policy;
  const termsDoc = requirements?.documents?.terms;
  const dataUse = requirements?.data_use;
  const ageGate = requirements?.age_gate;
  const companyName = requirements?.company_name || "we";

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 dark:border-(--card-border-color) p-4 bg-slate-50/60 dark:bg-(--page-body-bg)">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-primary" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t("consent_heading", "Your privacy choices")}</p>
      </div>

      {/* Who else can see the data, shown where it cannot be missed and before any
          box is ticked. Only appears for a sign-up through a partner's link. */}
      {dataUse?.partner_disclosure && (
        <p className="rounded-lg border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/70 dark:bg-emerald-900/15 px-3 py-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {dataUse.partner_disclosure.text}
        </p>
      )}

      {esignMode ? (
        <>
          {/* One tick, three consents. See the note on `esignMode`. */}
          <label htmlFor="consent-document" className="flex items-start gap-3 cursor-pointer">
            <Checkbox
              id="consent-document"
              className="mt-0.5"
              disabled={disabled}
              checked={values.privacy_policy && values.terms && values.data_use}
              onCheckedChange={(checked) => {
                const next = checked === true;
                onChange("privacy_policy", next);
                onChange("terms", next);
                onChange("data_use", next);
              }}
            />
            <span className="text-sm text-slate-600 dark:text-slate-400 leading-snug select-none">
              {t("consent_esign_document", "I have read and agree to the")}{" "}
              <a
                href={documentUrl || "/wapzio-legal.pdf"}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="font-semibold text-primary underline underline-offset-2 hover:text-emerald-700"
              >
                {t("consent_esign_document_name", "Terms & Privacy Policy")}
              </a>
              {", "}
              {t("consent_esign_document_tail", "including how my data is collected and used")}
            </span>
          </label>
        </>
      ) : (
        <>
      <label htmlFor="consent-privacy" className="flex items-start gap-3 cursor-pointer">
        <Checkbox id="consent-privacy" className="mt-0.5" disabled={disabled} checked={values.privacy_policy} onCheckedChange={(checked) => onChange("privacy_policy", checked === true)} />
        <span className="text-sm text-slate-600 dark:text-slate-400 leading-snug select-none">
          {privacyPrefix || t("agree_to", "I have read and agree to the")}{" "}
          <DocLink href={docHref(privacyDoc?.slug, "privacy-policy")} label={privacyDoc?.title || t("privacy_policy", "Privacy Policy")} documentKey="PRIVACY" />
        </span>
      </label>

      <label htmlFor="consent-terms" className="flex items-start gap-3 cursor-pointer">
        <Checkbox id="consent-terms" className="mt-0.5" disabled={disabled} checked={values.terms} onCheckedChange={(checked) => onChange("terms", checked === true)} />
        <span className="text-sm text-slate-600 dark:text-slate-400 leading-snug select-none">
          {t("consent_accept_terms", "I accept the")}{" "}
          <DocLink href={docHref(termsDoc?.slug, "terms-and-conditions")} label={termsDoc?.title || t("terms_conditions", "Terms and Conditions")} documentKey="TOS" />
        </span>
      </label>

      <label htmlFor="consent-data-use" className="flex items-start gap-3 cursor-pointer">
        <Checkbox id="consent-data-use" className="mt-0.5" disabled={disabled} checked={values.data_use} onCheckedChange={(checked) => onChange("data_use", checked === true)} />
        <span className="text-sm text-slate-600 dark:text-slate-400 leading-snug select-none">
          {t("consent_data_use", "I understand what data")} {companyName} {t("consent_data_use_tail", "collects about me and how it is used")}
        </span>
      </label>

        </>
      )}

      {!esignMode && (
        <>
      <button type="button" onClick={() => setShowDetails((prev) => !prev)} className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-emerald-700 transition-colors">
        {showDetails ? t("consent_hide_details", "Hide details") : t("consent_show_details", "What data do you collect and why?")}
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDetails ? "rotate-180" : ""}`} />
      </button>

      {showDetails && dataUse && (
        <div className="space-y-4 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-4 max-h-72 overflow-y-auto">
          <div className="space-y-3">
            {dataUse.items.map((item) => (
              <div key={item.key} className="space-y-0.5">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{item.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">{item.data}</p>
                <p className="text-xs text-slate-500 dark:text-slate-500 italic">{item.purpose}</p>
              </div>
            ))}
          </div>

          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{t("consent_sharing_title", "Who we share it with")}</p>
            <ul className="list-disc pl-4 space-y-0.5">
              {dataUse.sharing.map((line) => (
                <li key={line} className="text-xs text-slate-600 dark:text-slate-400">
                  {line}
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-600 dark:text-slate-400">{t("consent_no_selling", "We do not sell your personal data.")}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{t("consent_retention_title", "How long we keep it")}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">{dataUse.retention}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{t("consent_rights_title", "Your rights")}</p>
            <ul className="list-disc pl-4 space-y-0.5">
              {dataUse.rights.map((line) => (
                <li key={line} className="text-xs text-slate-600 dark:text-slate-400">
                  {line}
                </li>
              ))}
            </ul>
            {(dataUse.contact?.privacy_email || requirements?.contact_email) && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t("consent_contact", "To exercise these rights, contact")}{" "}
                <span className="font-semibold">{dataUse.contact?.privacy_email || requirements?.contact_email}</span>
              </p>
            )}
            {dataUse.contact?.contact_person_email && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t("consent_contact_person", "Questions about your data:")}{" "}
                <span className="font-semibold">
                  {dataUse.contact.contact_person_name ? `${dataUse.contact.contact_person_name}, ` : ""}
                  {dataUse.contact.contact_person_email}
                </span>
              </p>
            )}
            {dataUse.contact?.grievance_email && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t("consent_grievance", "Grievances:")}{" "}
                <span className="font-semibold">
                  {dataUse.contact.grievance_name ? `${dataUse.contact.grievance_name}, ` : ""}
                  {dataUse.contact.grievance_email}
                </span>
              </p>
            )}
            {dataUse.board_complaint_url && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <a href={dataUse.board_complaint_url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                  {t("consent_board_link", "Data Protection Board of India")}
                </a>
              </p>
            )}
            {dataUse.language_note && <p className="text-xs text-slate-500 dark:text-slate-500">{dataUse.language_note}</p>}
          </div>

          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            {t("consent_version_label", "Notice version")}: {dataUse.version}
          </p>
        </div>
      )}
        </>
      )}

      {/* Age stays its own tick in BOTH modes. DPDP s.9 is a declaration about
          the person, not about the document — signing a PDF does not establish
          how old the signatory is. */}
      <label htmlFor="consent-age" className="flex items-start gap-3 cursor-pointer">
        <Checkbox id="consent-age" className="mt-0.5" disabled={disabled} checked={values.age_confirmation} onCheckedChange={(checked) => onChange("age_confirmation", checked === true)} />
        <span className="text-sm text-slate-600 dark:text-slate-400 leading-snug select-none">
          {ageGate?.text || t("consent_age", "I am 18 years of age or older. This service is not available to persons under 18.")}
          <span className="ml-1 text-xs text-slate-400">
            ({ageGate?.basis || t("consent_age_basis", "Digital Personal Data Protection Act, 2023, section 9")})
          </span>
        </span>
      </label>

      <label htmlFor="consent-marketing" className="flex items-start gap-3 cursor-pointer border-t border-slate-200 dark:border-(--card-border-color) pt-3">
        <Checkbox id="consent-marketing" className="mt-0.5" disabled={disabled} checked={values.marketing} onCheckedChange={(checked) => onChange("marketing", checked === true)} />
        <span className="text-sm text-slate-600 dark:text-slate-400 leading-snug select-none">
          {requirements?.marketing?.description || t("consent_marketing", "Send me product updates, tips and offers by email. You can unsubscribe at any time.")}
          <span className="ml-1 text-xs text-slate-400">({t("consent_optional", "optional")})</span>
        </span>
      </label>
    </div>
  );
};

export default ConsentSection;
