"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, ShieldQuestion } from "lucide-react";

/**
 * Public data-principal rights request under the DPDP Act, 2023.
 *
 * The page is deliberate about a distinction most privacy forms blur: whether
 * Wapzio holds the data as Data Fiduciary or merely processes it for a business
 * customer. Where it is the latter, Wapzio must route the request to that
 * customer rather than answer it — answering directly would mean handing one
 * business's customer records to whoever filled in a web form.
 *
 * Nothing is acted on before identity is verified. Acting on an unverified
 * request is itself a disclosure risk under s.72A of the IT Act, so the form says
 * so up front rather than promising a speed it should not deliver.
 */

const REQUEST_TYPES = [
  { value: "access", label: "Show me the personal data you hold about me" },
  { value: "correction", label: "Correct something that is wrong" },
  { value: "erasure", label: "Delete my personal data" },
  { value: "withdraw_consent", label: "Withdraw my consent to being messaged" },
  { value: "portability", label: "Give me a copy I can take elsewhere" },
  { value: "nomination", label: "Nominate someone to act for me" },
  { value: "grievance", label: "Raise a grievance about how my data was handled" },
];

interface Contacts {
  data_protection_officer: { name: string; designation: string; email: string; phone: string | null } | null;
  grievance_officer: { name: string; email: string } | null;
  support_email: string | null;
  escalation: { note: string };
}

const DataRequestForm = () => {
  const [contacts, setContacts] = useState<Contacts | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ reference_no: string; due_by: string; next_step: string } | null>(null);

  const [form, setForm] = useState({
    request_type: "access",
    requester_name: "",
    requester_identifier: "",
    request_detail: "",
  });

  useEffect(() => {
    fetch("/api/compliance/contacts")
      .then((r) => r.json())
      .then((d) => setContacts(d?.data ?? null))
      .catch(() => setContacts(null));
  }, []);

  const fmt = (v: unknown) => {
    if (!v) return "—";
    try {
      return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata",
      }).format(new Date(String(v)));
    } catch {
      return "—";
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/compliance/privacy-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok || !data?.success) {
        setError(data?.message || "Could not record the request.");
        return;
      }
      setResult(data.data);
    } catch {
      setError("Could not reach the server. Please email us instead.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-500/30 dark:bg-emerald-500/10">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h3 className="text-lg font-semibold text-emerald-900 dark:text-emerald-200">Your request has been recorded</h3>
            <div className="mt-4 rounded-lg bg-white p-4 dark:bg-slate-800">
              <div className="text-xs uppercase tracking-wide text-slate-500">Reference number</div>
              <div className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{result.reference_no}</div>
              <div className="mt-2 text-sm text-slate-600 dark:text-slate-400">Due by {fmt(result.due_by)}</div>
            </div>
            <p className="mt-3 text-sm text-emerald-800 dark:text-emerald-300">{result.next_step}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-500/30 dark:bg-blue-500/10">
        <div className="flex items-start gap-3">
          <ShieldQuestion className="w-5 h-5 shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
          <div className="text-sm text-blue-900 dark:text-blue-200">
            <p className="font-semibold">Before you start — who holds your data?</p>
            <p className="mt-1.5">
              If you have a Wapzio account, we hold your account data ourselves and will answer you directly.
            </p>
            <p className="mt-1.5">
              If you received a WhatsApp message from a business that uses Wapzio, that business decides what data it
              holds about you and why. We only carry the messages on their instructions. In that case we will pass your
              request to them and tell you we have done so — we cannot hand over another business&apos;s customer records
              on the strength of a web form.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={submit} className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Make a request</h2>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="dtype" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              What would you like us to do? <span className="text-red-500">*</span>
            </label>
            <select id="dtype" value={form.request_type}
              onChange={(e) => setForm({ ...form, request_type: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100">
              {REQUEST_TYPES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="dname" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Your name</label>
              <input id="dname" type="text" value={form.requester_name}
                onChange={(e) => setForm({ ...form, requester_name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100" />
            </div>
            <div>
              <label htmlFor="dident" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Email or phone number your request relates to <span className="text-red-500">*</span>
              </label>
              <input id="dident" required type="text" value={form.requester_identifier}
                onChange={(e) => setForm({ ...form, requester_identifier: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100" />
            </div>
          </div>

          <div>
            <label htmlFor="ddetail" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Anything that would help us find your data
            </label>
            <textarea id="ddetail" rows={4} value={form.request_detail}
              onChange={(e) => setForm({ ...form, request_detail: e.target.value })}
              placeholder="For example: the name of the business that messaged you, or roughly when."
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
          {submitting ? "Submitting…" : "Submit request"}
        </button>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          We will verify who you are before acting. We do this because acting on an unverified request could mean
          disclosing someone&apos;s personal data to the wrong person.
        </p>
      </form>

      {(contacts?.data_protection_officer || contacts?.grievance_officer) && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Prefer to write to us?</h2>
          <dl className="mt-3 space-y-2 text-sm">
            {contacts.data_protection_officer && (
              <div>
                <dt className="text-slate-500">{contacts.data_protection_officer.designation}</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">
                  {contacts.data_protection_officer.name} —{" "}
                  <a href={`mailto:${contacts.data_protection_officer.email}`} className="text-blue-600 underline dark:text-blue-400">
                    {contacts.data_protection_officer.email}
                  </a>
                </dd>
              </div>
            )}
            {contacts.grievance_officer && (
              <div>
                <dt className="text-slate-500">Grievance Officer</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">
                  {contacts.grievance_officer.name} —{" "}
                  <a href={`mailto:${contacts.grievance_officer.email}`} className="text-blue-600 underline dark:text-blue-400">
                    {contacts.grievance_officer.email}
                  </a>
                </dd>
              </div>
            )}
          </dl>
          {contacts.escalation?.note && (
            <p className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              {contacts.escalation.note}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default DataRequestForm;
