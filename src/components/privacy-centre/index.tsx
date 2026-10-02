"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  ShieldCheck, FileText, CheckCircle2, Ban, Database, AlertTriangle,
  Download, Loader2, ClipboardCheck, ExternalLink,
} from "lucide-react";
import {
  useGetPrivacyOverviewQuery,
  useGetMyAcceptancesQuery,
  useGetMyConsentsQuery,
  useGetMySuppressionQuery,
  useGetMyComplianceChecksQuery,
  useGetMyDataQuery,
  useGetMarketingConsentQuery,
  useSetMarketingConsentMutation,
  useAcceptOutstandingMutation,
} from "@/src/redux/api/privacyApi";

/**
 * The tenant-facing Privacy Centre.
 *
 * Two separate obligations are shown side by side, and the page keeps them
 * visibly apart because conflating them is what gets businesses into trouble:
 *
 *   What Wapzio holds about YOU — Wapzio is the Data Fiduciary for the account
 *   itself, and the DPDP Act gives the account holder a right to see it.
 *
 *   What YOU hold about your contacts — here the tenant is the Data Fiduciary
 *   and Wapzio only processes on their instructions. When a recipient complains
 *   it is the tenant who must produce the consent, so the tenant needs to see
 *   how much of their audience is actually covered before that day arrives.
 */

/** Where each document is published, so the banner can link to what it asks people to accept. */
const DOCUMENT_LINKS: Record<string, string> = {
  TOS: "/terms-and-conditions",
  PRIVACY: "/privacy-policy",
  REFUND: "/refund-policy",
  COOKIE: "/cookie-policy",
  AUP: "/page/acceptable-use-policy",
  WA_CONSENT: "/page/whatsapp-consent-policy",
  DPDP_NOTICE: "/page/dpdp-notice",
  GRIEVANCE: "/grievance-redressal",
  DATA_USE: "/privacy-policy",
};

const fmt = (value: unknown, withTime = false) => {
  if (!value) return "—";
  try {
    return format(new Date(String(value)), withTime ? "dd MMM yyyy, HH:mm" : "dd MMM yyyy");
  } catch {
    return "—";
  }
};

/**
 * Marketing email consent, switched on or off in one click.
 *
 * DPDP s.6(4) and Rule 3 say withdrawing consent must be as easy as giving it, and
 * the sign-up gave it with a single tick. So this is one switch, not an email to
 * support. Service and security emails are not marketing and are not affected.
 * Each change is recorded in the audit log by the server.
 */
const MarketingChoice = () => {
  const { t } = useTranslation();
  const { data, isLoading } = useGetMarketingConsentQuery();
  const [setMarketing, { isLoading: saving }] = useSetMarketingConsentMutation();
  const state = data?.data;

  const flip = async () => {
    if (!state) return;
    try {
      const res = await setMarketing({ opted_in: !state.opted_in }).unwrap();
      toast.success(res.message);
    } catch (error) {
      const message = (error as { data?: { message?: string } })?.data?.message;
      toast.error(message || t("privacy_marketing_error", "Could not save your choice. Please try again."));
    }
  };

  return (
    <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
        {t("privacy_your_choices", "Your choices")}
      </h3>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {t("privacy_marketing_title", "Marketing emails")}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
            {t(
              "privacy_marketing_desc",
              "Product updates, tips and offers from Wapzio. Service and security emails are always sent, whatever you choose here."
            )}
          </div>
          {state && (
            <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
              {state.changed_at
                ? `${state.opted_in ? t("privacy_marketing_on_since", "Switched on") : t("privacy_marketing_off_since", "Switched off")} ${format(new Date(state.changed_at), "d MMM yyyy, h:mm a")}`
                : state.opted_in && state.consented_at
                  ? `${t("privacy_marketing_agreed", "You agreed at sign-up on")} ${format(new Date(state.consented_at), "d MMM yyyy")}`
                  : t("privacy_marketing_never", "You did not opt in.")}
            </div>
          )}
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={state?.opted_in === true}
          aria-label={t("privacy_marketing_title", "Marketing emails")}
          onClick={flip}
          disabled={isLoading || saving || !state}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-60 ${
            state?.opted_in ? "bg-primary" : "bg-gray-300 dark:bg-gray-600"
          }`}
        >
          <span
            className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              state?.opted_in ? "translate-x-5" : ""
            }`}
          />
        </button>
      </div>
    </div>
  );
};

type TabKey = "overview" | "agreements" | "consent" | "optouts" | "checks" | "mydata";

const PrivacyCentre = () => {
  const { t } = useTranslation();
  const [tab, setTab] = useState<TabKey>("overview");
  const [exporting, setExporting] = useState(false);

  const { data: overview, isLoading } = useGetPrivacyOverviewQuery();
  const { data: acceptances } = useGetMyAcceptancesQuery({ limit: 50 }, { skip: tab !== "agreements" && tab !== "overview" });
  const { data: consents } = useGetMyConsentsQuery({ limit: 50 }, { skip: tab !== "consent" });
  const { data: suppression } = useGetMySuppressionQuery({ limit: 50 }, { skip: tab !== "optouts" });
  const { data: checks } = useGetMyComplianceChecksQuery({ limit: 50 }, { skip: tab !== "checks" });
  const { data: myData } = useGetMyDataQuery(undefined, { skip: tab !== "mydata" });
  const [acceptOutstanding, { isLoading: accepting }] = useAcceptOutstandingMutation();

  const o = overview?.data;

  const TABS: { key: TabKey; label: string; icon: typeof ShieldCheck }[] = [
    { key: "overview", label: t("privacy_tab_overview", "Overview"), icon: ShieldCheck },
    { key: "agreements", label: t("privacy_tab_agreements", "What you agreed to"), icon: FileText },
    { key: "consent", label: t("privacy_tab_consent", "Consent records"), icon: CheckCircle2 },
    { key: "optouts", label: t("privacy_tab_optouts", "Opt-outs"), icon: Ban },
    { key: "checks", label: t("privacy_tab_checks", "Campaign checks"), icon: ClipboardCheck },
    { key: "mydata", label: t("privacy_tab_mydata", "Your data"), icon: Database },
  ];

  const handleExport = async () => {
    try {
      setExporting(true);
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || "/api";
      const response = await fetch(`${base}/privacy/consents/export`);
      if (!response.ok) throw new Error(`Export failed (${response.status})`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `consent-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("privacy_export_failed", "Export failed"));
    } finally {
      setExporting(false);
    }
  };

  const coverage = o?.audience.coverage_percent;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          {t("privacy_title", "Privacy & Consent")}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-3xl">
          {t(
            "privacy_subtitle",
            "Your record of what you agreed to, what consent you hold for the people you message, and who has opted out. Under the Digital Personal Data Protection Act you are responsible for the consent behind your own audience — this is where you can see and export it."
          )}
        </p>
      </div>

      {/* Things that need attention */}
      {o && o.acceptances.outstanding.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-500/30 dark:bg-amber-500/10">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <div className="min-w-0 flex-1 text-sm text-amber-900 dark:text-amber-200">
              <p>
                <span className="font-semibold">{t("privacy_reaccept_needed", "You are not on the current terms.")}</span>{" "}
                {o.acceptances.outstanding.map((doc) => `${doc.title} v${doc.version}`).join(", ")}
                {o.acceptances.outstanding.some((doc) => doc.is_material_change) && (
                  <span> — {t("privacy_material_change", "this is a material change.")}</span>
                )}
              </p>

              <ul className="mt-2 space-y-1">
                {o.acceptances.outstanding.map((doc) => (
                  <li key={doc.document_key} className="flex flex-wrap items-center gap-2 text-xs">
                    <a
                      href={DOCUMENT_LINKS[doc.document_key] || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium underline"
                    >
                      {doc.title} <ExternalLink className="w-3 h-3" />
                    </a>
                    {doc.change_summary && <span className="opacity-80">— {doc.change_summary}</span>}
                  </li>
                ))}
              </ul>

              {/* Reading the documents is a link away, and the button says what it
                  records. An "I agree" the user could not have read is the kind of
                  assent a court declines to credit. */}
              <button
                type="button"
                disabled={accepting}
                onClick={async () => {
                  try {
                    const res = await acceptOutstanding({ source_screen: "/privacy_centre" }).unwrap();
                    toast.success(
                      t("privacy_accepted", `Recorded your acceptance of ${res.data.accepted.length} document(s).`)
                    );
                  } catch {
                    toast.error(t("privacy_accept_failed", "Could not record your acceptance. Please try again."));
                  }
                }}
                className="mt-3 inline-flex items-center gap-2 rounded-md bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
              >
                {accepting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {t("privacy_accept_btn", "I have read and accept these documents")}
              </button>

              <p className="mt-2 text-[11px] opacity-80">
                {t(
                  "privacy_accept_note",
                  "We record the version, its exact text, the time, and the address you accepted from. That record is what protects you as much as us if the terms are ever disputed."
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {o && coverage !== null && coverage !== undefined && coverage < 50 && o.audience.contacts > 0 && (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm dark:border-amber-500/30 dark:bg-amber-500/10">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <div className="text-amber-900 dark:text-amber-200">
            <span className="font-semibold">
              {t("privacy_low_coverage", `Only ${coverage}% of your contacts have a consent record.`)}
            </span>{" "}
            {t(
              "privacy_low_coverage_detail",
              "If a recipient complains, the consent for the rest rests on your general warranty rather than on a dated record naming who collected it. Recording consent at import strengthens your position."
            )}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex gap-1 -mb-px overflow-x-auto">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                tab === item.key
                  ? "border-gray-900 text-gray-900 dark:border-gray-100 dark:text-gray-100"
                  : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {isLoading && (
        <div className="py-12 text-center">
          <Loader2 className="w-5 h-5 animate-spin inline text-gray-400" />
        </div>
      )}

      {/* ---------------- Overview ---------------- */}
      {tab === "overview" && o && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: t("privacy_stat_contacts", "Contacts"), value: o.audience.contacts.toLocaleString() },
              { label: t("privacy_stat_consent", "With consent record"), value: o.audience.consent_active.toLocaleString() },
              { label: t("privacy_stat_coverage", "Coverage"), value: coverage === null ? "—" : `${coverage}%` },
              { label: t("privacy_stat_suppressed", "Opted out"), value: o.audience.suppressed.toLocaleString() },
            ].map((stat) => (
              <div key={stat.label} className="rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-700">
                <div className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">{stat.label}</div>
                <div className="text-xl font-semibold tabular-nums text-gray-900 dark:text-gray-100">{stat.value}</div>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
              {t("privacy_current_docs", "Documents currently in force")}
            </h3>
            <div className="space-y-2">
              {o.current_documents.map((doc) => (
                <div key={doc.document_key} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="text-gray-700 dark:text-gray-300">{doc.title}</span>
                  <span className="text-xs text-gray-400">
                    v{doc.version} · {t("privacy_effective", "effective")} {fmt(doc.effective_from)} ·{" "}
                    <code className="font-mono text-[10px]">{doc.body_sha256?.slice(0, 12)}…</code>
                  </span>
                </div>
              ))}
              {o.current_documents.length === 0 && (
                <p className="text-xs text-gray-400">{t("privacy_no_docs", "No published documents yet.")}</p>
              )}
            </div>
          </div>

          {o.last_campaign_check && (
            <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                {t("privacy_last_check", "Most recent campaign check")}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {o.last_campaign_check.campaign_name || t("privacy_a_campaign", "A campaign")} ·{" "}
                {fmt(o.last_campaign_check.evaluated_at, true)} —{" "}
                <span className="font-semibold">{o.last_campaign_check.audience_final.toLocaleString()}</span>{" "}
                {t("privacy_of", "of")} {o.last_campaign_check.audience_total.toLocaleString()}{" "}
                {t("privacy_recipients_sent", "recipients sent")}
                {o.last_campaign_check.audience_suppressed > 0 && (
                  <>, {o.last_campaign_check.audience_suppressed.toLocaleString()} {t("privacy_dropped_optout", "dropped for opting out")}</>
                )}
                .
              </p>
            </div>
          )}
        </div>
      )}

      {/* ---------------- Agreements ---------------- */}
      {tab === "agreements" && (
        <div className="rounded-lg border border-gray-200 overflow-hidden dark:border-gray-700">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/60">
                <tr className="text-left text-xs font-semibold text-gray-600 dark:text-gray-300">
                  <th className="px-4 py-2.5">{t("privacy_col_document", "Document")}</th>
                  <th className="px-4 py-2.5">{t("privacy_col_version", "Version")}</th>
                  <th className="px-4 py-2.5">{t("privacy_col_accepted", "Accepted")}</th>
                  <th className="px-4 py-2.5">{t("privacy_col_by", "By")}</th>
                  <th className="px-4 py-2.5">{t("privacy_col_from", "From")}</th>
                  <th className="px-4 py-2.5">{t("privacy_col_proof", "Proof")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {(acceptances?.data.rows || []).map((row) => (
                  <tr key={row._id}>
                    <td className="px-4 py-2.5 text-gray-900 dark:text-gray-100">{row.document_title || row.document_key}</td>
                    <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-gray-400">v{row.document_version}</td>
                    <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-gray-400 whitespace-nowrap">{fmt(row.accepted_at, true)}</td>
                    <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-gray-400">{row.user_email || "—"}</td>
                    <td className="px-4 py-2.5 text-xs text-gray-500">
                      <code className="font-mono text-[11px]">{row.ip_address || "—"}</code>
                    </td>
                    <td className="px-4 py-2.5 text-xs">
                      {row.migrated_from ? (
                        <span
                          className="text-amber-600 dark:text-amber-400"
                          title={t("privacy_migrated_note", "Recorded before document versions were hashed. The acceptance itself is on record; the exact text shown at the time is not retained.")}
                        >
                          {t("privacy_no_hash", "no hash")}
                        </span>
                      ) : (
                        <code className="font-mono text-[10px] text-gray-500">{row.document_sha256?.slice(0, 14)}…</code>
                      )}
                    </td>
                  </tr>
                ))}
                {(acceptances?.data.rows.length ?? 0) === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-400">
                      {t("privacy_no_acceptances", "No acceptance records yet.")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---------------- Consent ---------------- */}
      {tab === "consent" && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-2xl">
              {t(
                "privacy_consent_hint",
                "Each row names the person at your end who declared that consent existed. If a recipient complains, this is the record you produce — and the reason it matters who declared it."
              )}
            </p>
            <button
              type="button"
              onClick={handleExport}
              disabled={exporting}
              className="inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              {t("privacy_export_consent", "Export CSV")}
            </button>
          </div>

          <div className="rounded-lg border border-gray-200 overflow-hidden dark:border-gray-700">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800/60">
                  <tr className="text-left text-xs font-semibold text-gray-600 dark:text-gray-300">
                    <th className="px-4 py-2.5">{t("privacy_col_number", "Number")}</th>
                    <th className="px-4 py-2.5">{t("privacy_col_purpose", "Purpose")}</th>
                    <th className="px-4 py-2.5">{t("privacy_col_source", "Source")}</th>
                    <th className="px-4 py-2.5">{t("privacy_col_declared_by", "Declared by")}</th>
                    <th className="px-4 py-2.5">{t("privacy_col_collected", "Collected")}</th>
                    <th className="px-4 py-2.5">{t("privacy_col_status", "Status")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {(consents?.data.rows || []).map((row) => (
                    <tr key={row._id}>
                      <td className="px-4 py-2.5"><code className="text-xs">{row.identifier}</code></td>
                      <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-gray-400">{row.purpose}</td>
                      <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-gray-400">{row.source_type?.replace(/_/g, " ")}</td>
                      <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-gray-400">{row.declared_by_email || row.declared_by_name || "—"}</td>
                      <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">{fmt(row.collected_at, true)}</td>
                      <td className="px-4 py-2.5">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                          row.status === "active"
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                            : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                        }`}>
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {(consents?.data.rows.length ?? 0) === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-400">
                        {t("privacy_no_consents", "No consent records yet. Record consent when importing contacts to build this ledger.")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- Opt-outs ---------------- */}
      {tab === "optouts" && (
        <div className="space-y-3">
          <p className="text-xs text-gray-500 dark:text-gray-400 max-w-2xl">
            {t(
              "privacy_optout_hint",
              "This list is read-only, deliberately. An opt-out list that could be edited by the person who benefits from ignoring it would not be evidence that opt-outs were honoured. Entries are checked again at the moment each message is sent, not only when a campaign is built."
            )}
          </p>

          <div className="rounded-lg border border-gray-200 overflow-hidden dark:border-gray-700">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800/60">
                  <tr className="text-left text-xs font-semibold text-gray-600 dark:text-gray-300">
                    <th className="px-4 py-2.5">{t("privacy_col_number", "Number")}</th>
                    <th className="px-4 py-2.5">{t("privacy_col_reason", "Reason")}</th>
                    <th className="px-4 py-2.5">{t("privacy_col_when", "When")}</th>
                    <th className="px-4 py-2.5">{t("privacy_col_recorded_by", "Recorded by")}</th>
                    <th className="px-4 py-2.5">{t("privacy_col_status", "Status")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {(suppression?.data.rows || []).map((row) => (
                    <tr key={row._id}>
                      <td className="px-4 py-2.5">
                        <code className="text-xs">{row.identifier}</code>
                        {row.is_global && (
                          <span className="ml-2 rounded-full bg-red-50 px-1.5 py-0.5 text-[10px] font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-400">
                            {t("privacy_global", "platform-wide")}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-gray-400">{row.reason?.replace(/_/g, " ")}</td>
                      <td className="px-4 py-2.5 text-xs text-gray-500 whitespace-nowrap">{fmt(row.suppressed_at, true)}</td>
                      <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-gray-400">{row.suppressed_by}</td>
                      <td className="px-4 py-2.5 text-xs">
                        {row.is_active
                          ? <span className="text-gray-700 dark:text-gray-300">{t("privacy_suppressed", "suppressed")}</span>
                          : <span className="text-gray-400">{t("privacy_released", "released")} {fmt(row.released_at)}</span>}
                      </td>
                    </tr>
                  ))}
                  {(suppression?.data.rows.length ?? 0) === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-400">
                        {t("privacy_no_optouts", "Nobody has opted out yet.")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- Campaign checks ---------------- */}
      {tab === "checks" && (
        <div className="space-y-3">
          <p className="text-xs text-gray-500 dark:text-gray-400 max-w-2xl">
            {t(
              "privacy_checks_hint",
              "What the compliance check saw at the moment each campaign was dispatched — how many recipients were dropped, and the confirmation you gave. These figures are frozen at send time and cannot be changed afterwards."
            )}
          </p>

          <div className="space-y-2">
            {(checks?.data.rows || []).map((row) => (
              <div key={row._id} className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      {row.campaign_name || t("privacy_a_campaign", "A campaign")}
                    </div>
                    <div className="text-xs text-gray-400">
                      {fmt(row.evaluated_at, true)}
                      {row.template_name ? ` · ${row.template_name}` : ""}
                      {row.template_category ? ` · ${row.template_category}` : ""}
                    </div>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    row.outcome === "blocked"
                      ? "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                      : row.outcome === "pass_with_drops"
                        ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                        : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                  }`}>
                    {row.outcome.replace(/_/g, " ")}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-600 dark:text-gray-400">
                  <span>{t("privacy_audience", "Audience")}: <strong className="tabular-nums">{row.audience_total.toLocaleString()}</strong></span>
                  <span>{t("privacy_sent_to", "Sent to")}: <strong className="tabular-nums">{row.audience_final.toLocaleString()}</strong></span>
                  {row.audience_suppressed > 0 && (
                    <span className="text-amber-600 dark:text-amber-400">
                      {t("privacy_dropped_suppressed", "Dropped (suppressed)")}: <strong className="tabular-nums">{row.audience_suppressed.toLocaleString()}</strong>
                    </span>
                  )}
                  {row.audience_opted_out > 0 && (
                    <span className="text-amber-600 dark:text-amber-400">
                      {t("privacy_dropped_optout2", "Dropped (opted out)")}: <strong className="tabular-nums">{row.audience_opted_out.toLocaleString()}</strong>
                    </span>
                  )}
                </div>

                {row.client_affirmation_text && (
                  <p className="mt-2 rounded-md bg-gray-50 px-3 py-2 text-[11px] italic text-gray-600 dark:bg-gray-800/60 dark:text-gray-400">
                    &ldquo;{row.client_affirmation_text}&rdquo;
                  </p>
                )}
                {row.block_reason && (
                  <p className="mt-2 text-xs text-red-600 dark:text-red-400">{row.block_reason}</p>
                )}
              </div>
            ))}
            {(checks?.data.rows.length ?? 0) === 0 && (
              <div className="rounded-lg border border-gray-200 py-10 text-center text-sm text-gray-400 dark:border-gray-700">
                {t("privacy_no_checks", "No campaign has been through the compliance check yet.")}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ---------------- My data ---------------- */}
      {tab === "mydata" && myData && (
        <div className="space-y-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 max-w-2xl">
            {t(
              "privacy_mydata_hint",
              "What Wapzio holds about your account, and why. This covers your own personal data — your contacts' data belongs to you and is exported from the Contacts area."
            )}
          </p>

          <MarketingChoice />

          <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">
              {t("privacy_what_we_hold", "What we hold and why")}
            </h3>
            <div className="space-y-3">
              {myData.data.data_use.items.map((item) => (
                <div key={item.key} className="border-l-2 border-gray-200 pl-3 dark:border-gray-600">
                  <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.title}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">{item.data}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-500 mt-0.5 italic">{item.purpose}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                {t("privacy_shared_with", "Shared with")}
              </h3>
              <ul className="space-y-1 text-xs text-gray-600 dark:text-gray-400 list-disc list-inside">
                {myData.data.sharing.map((line) => <li key={line}>{line}</li>)}
              </ul>
            </div>

            <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                {t("privacy_your_rights", "Your rights")}
              </h3>
              <ul className="space-y-1 text-xs text-gray-600 dark:text-gray-400 list-disc list-inside">
                {myData.data.rights.map((line) => <li key={line}>{line}</li>)}
              </ul>
            </div>
          </div>

          {myData.data.retention && (
            <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">
                {t("privacy_retention", "How long we keep it")}
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-400">{myData.data.retention}</p>
            </div>
          )}

          {myData.data.grievance_contact.email && (
            <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">
                {t("privacy_grievance", "Raising a grievance")}
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {myData.data.grievance_contact.note}{" "}
                <a href={`mailto:${myData.data.grievance_contact.email}`} className="underline">
                  {myData.data.grievance_contact.email}
                </a>
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PrivacyCentre;
