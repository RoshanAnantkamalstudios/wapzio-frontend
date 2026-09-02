"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Search, Clock } from "lucide-react";

/**
 * Public grievance intake.
 *
 * Rule 3(2) of the IT (Intermediary Guidelines and Digital Media Ethics Code)
 * Rules, 2021 requires an intermediary to publish a Grievance Officer and to
 * acknowledge a complaint within 24 hours and dispose of it within 15 days.
 * Meeting those obligations is a *condition* of the s.79 safe harbour, so this
 * form is not a support widget — it is the mechanism the shield rests on.
 *
 * Unauthenticated on purpose: the people who need it are message recipients and
 * data principals who have no Wapzio account.
 */

interface Contacts {
  entity: {
    legal_name: string | null;
    brand: string;
    cin: string | null;
    gstin: string | null;
    registered_address: string | null;
    phone: string | null;
  };
  grievance_officer: {
    name: string;
    designation: string;
    email: string;
    phone: string | null;
    address: string | null;
  } | null;
  service_levels: { acknowledgement_hours: number; disposal_days: number; basis: string };
  data_protection_officer: { name: string; designation: string; email: string; phone: string | null } | null;
  escalation: { note: string };
  support_email: string | null;
  configured: boolean;
}

const CATEGORIES = [
  { value: "spam_or_unsolicited", label: "I received messages I never agreed to" },
  { value: "data_privacy", label: "My personal data has been misused" },
  { value: "content", label: "The content of a message is unlawful or offensive" },
  { value: "impersonation", label: "Someone is impersonating a person or business" },
  { value: "billing", label: "A billing or payment problem" },
  { value: "service_failure", label: "The service did not work as promised" },
  { value: "other", label: "Something else" },
];

const GrievanceForm = () => {
  const [contacts, setContacts] = useState<Contacts | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ reference_no: string; acknowledgement_due_by: string; resolution_due_by: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    complainant_name: "",
    complainant_email: "",
    complainant_phone: "",
    related_phone_number: "",
    category: "spam_or_unsolicited",
    subject: "",
    description: "",
    is_data_principal: true,
  });

  const [lookupRef, setLookupRef] = useState("");
  const [lookupResult, setLookupResult] = useState<Record<string, unknown> | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/compliance/contacts")
      .then((r) => r.json())
      .then((d) => setContacts(d?.data ?? null))
      .catch(() => setContacts(null));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/compliance/grievances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok || !data?.success) {
        setError(data?.message || "Could not record the grievance.");
        return;
      }
      setResult(data.data);
    } catch {
      setError("Could not reach the server. Please email us instead.");
    } finally {
      setSubmitting(false);
    }
  };

  const lookup = async () => {
    setLookupError(null);
    setLookupResult(null);
    if (!lookupRef.trim()) return;
    try {
      const response = await fetch(`/api/compliance/status/${encodeURIComponent(lookupRef.trim())}`);
      const data = await response.json();
      if (!response.ok || !data?.success) {
        setLookupError(data?.message || "Not found.");
        return;
      }
      setLookupResult(data.data);
    } catch {
      setLookupError("Could not reach the server.");
    }
  };

  const fmt = (v: unknown) => {
    if (!v) return "—";
    try {
      return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
        hour12: true, timeZone: "Asia/Kolkata",
      }).format(new Date(String(v))) + " IST";
    } catch {
      return "—";
    }
  };

  if (result) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-500/30 dark:bg-emerald-500/10">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h3 className="text-lg font-semibold text-emerald-900 dark:text-emerald-200">Your grievance has been recorded</h3>
            <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-300">
              Keep this reference number. You can use it to check the status at any time.
            </p>
            <div className="mt-4 rounded-lg bg-white p-4 dark:bg-slate-800">
              <div className="text-xs uppercase tracking-wide text-slate-500">Reference number</div>
              <div className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{result.reference_no}</div>
              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">We will acknowledge by</dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">{fmt(result.acknowledgement_due_by)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">We will resolve by</dt>
                  <dd className="font-medium text-slate-900 dark:text-slate-100">{fmt(result.resolution_due_by)}</dd>
                </div>
              </dl>
            </div>
            <p className="mt-3 text-xs text-emerald-700 dark:text-emerald-400">
              These are the periods set by Rule 3(2) of the IT (Intermediary Guidelines) Rules, 2021 — 24 hours to
              acknowledge and 15 days to dispose of the complaint.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Published officer details */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Grievance Officer</h2>

        {contacts?.grievance_officer ? (
          <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
            <div><dt className="text-slate-500">Name</dt><dd className="font-medium text-slate-900 dark:text-slate-100">{contacts.grievance_officer.name}</dd></div>
            <div><dt className="text-slate-500">Designation</dt><dd className="font-medium text-slate-900 dark:text-slate-100">{contacts.grievance_officer.designation}</dd></div>
            <div><dt className="text-slate-500">Email</dt><dd className="font-medium"><a href={`mailto:${contacts.grievance_officer.email}`} className="text-blue-600 underline dark:text-blue-400">{contacts.grievance_officer.email}</a></dd></div>
            {contacts.grievance_officer.phone && (
              <div><dt className="text-slate-500">Phone</dt><dd className="font-medium text-slate-900 dark:text-slate-100">{contacts.grievance_officer.phone}</dd></div>
            )}
            {contacts.grievance_officer.address && (
              <div className="sm:col-span-2"><dt className="text-slate-500">Address</dt><dd className="font-medium text-slate-900 dark:text-slate-100">{contacts.grievance_officer.address}</dd></div>
            )}
          </dl>
        ) : (
          // Said plainly rather than filled in with something plausible. The value
          // of this disclosure is entirely that it is true.
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm dark:border-amber-500/30 dark:bg-amber-500/10">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span className="text-amber-900 dark:text-amber-200">
              A Grievance Officer has not yet been published. You can still submit a grievance below and it will be
              recorded with the same deadlines.
              {contacts?.support_email && (
                <> You may also write to <a href={`mailto:${contacts.support_email}`} className="underline">{contacts.support_email}</a>.</>
              )}
            </span>
          </div>
        )}

        {contacts?.service_levels && (
          <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Acknowledged within {contacts.service_levels.acknowledgement_hours} hours</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Resolved within {contacts.service_levels.disposal_days} days</span>
            <span className="w-full text-[11px] text-slate-400">{contacts.service_levels.basis}</span>
          </div>
        )}

        {contacts?.entity?.legal_name && (
          <p className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {contacts.entity.legal_name}
            {contacts.entity.cin ? ` · CIN ${contacts.entity.cin}` : ""}
            {contacts.entity.gstin ? ` · GSTIN ${contacts.entity.gstin}` : ""}
            {contacts.entity.registered_address ? ` · ${contacts.entity.registered_address}` : ""}
            {contacts.entity.brand ? ` — operating the platform under the brand "${contacts.entity.brand}"` : ""}
          </p>
        )}
      </div>

      {/* Intake */}
      <form onSubmit={submit} className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Submit a grievance</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          If you received a message you did not agree to, tell us the number it came from. That is what lets us trace it
          to the business responsible.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="gname" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Your name</label>
            <input id="gname" type="text" value={form.complainant_name}
              onChange={(e) => setForm({ ...form, complainant_name: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100" />
          </div>
          <div>
            <label htmlFor="gemail" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Your email <span className="text-slate-400">(or a phone number below)</span>
            </label>
            <input id="gemail" type="email" value={form.complainant_email}
              onChange={(e) => setForm({ ...form, complainant_email: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100" />
          </div>
          <div>
            <label htmlFor="gphone" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Your phone number</label>
            <input id="gphone" type="tel" value={form.complainant_phone}
              onChange={(e) => setForm({ ...form, complainant_phone: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100" />
          </div>
          <div>
            <label htmlFor="gfrom" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              The number that messaged you
            </label>
            <input id="gfrom" type="tel" placeholder="e.g. 91 77769 53337" value={form.related_phone_number}
              onChange={(e) => setForm({ ...form, related_phone_number: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="gcat" className="block text-sm font-medium text-slate-700 dark:text-slate-300">What is this about?</label>
            <select id="gcat" value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100">
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="gdesc" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              What happened? <span className="text-red-500">*</span>
            </label>
            <textarea id="gdesc" required rows={5} value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Include dates and anything that would help us identify the messages."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100" />
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm dark:border-red-500/30 dark:bg-red-500/10">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <span className="text-red-800 dark:text-red-300">{error}</span>
          </div>
        )}

        <button type="submit" disabled={submitting}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60 dark:bg-white dark:text-slate-900">
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitting ? "Submitting…" : "Submit grievance"}
        </button>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          We record what you submit, the time we received it, and the deadlines that follow from it. We use it only to
          investigate and respond to this grievance.
        </p>
      </form>

      {/* Status lookup */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Check a reference number</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <input type="text" value={lookupRef} onChange={(e) => setLookupRef(e.target.value)}
            placeholder="WZ-GRV-2026-0001"
            className="flex-1 min-w-[220px] rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100" />
          <button type="button" onClick={lookup}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700">
            <Search className="w-4 h-4" /> Check
          </button>
        </div>

        {lookupError && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{lookupError}</p>}

        {lookupResult && (
          <dl className="mt-4 space-y-1.5 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-slate-500">Reference</dt><dd className="font-medium text-slate-900 dark:text-slate-100">{String(lookupResult.reference_no)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-slate-500">Received</dt><dd className="text-slate-900 dark:text-slate-100">{fmt(lookupResult.received_at)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-slate-500">Status</dt><dd className="font-medium text-slate-900 dark:text-slate-100">{String(lookupResult.status)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-slate-500">Acknowledged</dt><dd className="text-slate-900 dark:text-slate-100">{fmt(lookupResult.acknowledged_at)}</dd></div>
            {lookupResult.disposal_deadline !== undefined && (
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Resolve by</dt><dd className="text-slate-900 dark:text-slate-100">{fmt(lookupResult.disposal_deadline)}</dd></div>
            )}
            {lookupResult.due_at !== undefined && (
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Due by</dt><dd className="text-slate-900 dark:text-slate-100">{fmt(lookupResult.due_at)}</dd></div>
            )}
          </dl>
        )}

        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
          A reference number shows only the dates and the current state. It never reveals the contents of a complaint, so
          nothing is exposed if someone else guesses one.
        </p>
      </div>

      {contacts?.escalation?.note && (
        <p className="text-xs text-slate-500 dark:text-slate-400">{contacts.escalation.note}</p>
      )}
    </div>
  );
};

export default GrievanceForm;
