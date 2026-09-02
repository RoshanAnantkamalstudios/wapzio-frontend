"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Globe, Loader2 } from "lucide-react";

/**
 * The published sub-processor register.
 *
 * Clause 2.6 of the DPA obliges Wapzio to keep a current list available to
 * Clients, and s.8(2) of the DPDP Act requires a valid contract down the chain.
 * A placeholder URL naming no vendors — which is what the earlier legal pack had
 * — satisfies neither, and is the first thing an enterprise security review asks
 * for.
 *
 * An empty register is shown as empty. Padding it out would misrepresent who
 * actually touches Client data.
 */

interface SubProcessor {
  name: string;
  purpose: string;
  location: string;
  data_categories: string;
  website: string;
  dpa_in_place: boolean;
}

interface RegisterData {
  entity: string;
  notice_days: number;
  sub_processors: SubProcessor[];
  configured: boolean;
  note: string;
}

const SubProcessorRegister = () => {
  const [data, setData] = useState<RegisterData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/compliance/sub-processors")
      .then((r) => r.json())
      .then((d) => setData(d?.data ?? null))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-12 text-center">
        <Loader2 className="inline w-5 h-5 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {data?.entity || "Wapzio"} engages the third parties listed below to help deliver the service. Each of them
          may process personal data on our behalf, and each is bound by a written agreement imposing obligations no less
          protective than those we owe our Clients.
        </p>
        {data?.notice_days ? (
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            We notify Clients at least <strong>{data.notice_days} days</strong> before engaging a new sub-processor, so
            there is time to object.
          </p>
        ) : null}
      </div>

      {!data?.configured ? (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-500/30 dark:bg-amber-500/10">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
          <div className="text-sm text-amber-900 dark:text-amber-200">
            <p className="font-semibold">No sub-processors have been published yet.</p>
            <p className="mt-1">
              This register is maintained by {data?.entity || "Wapzio"} and will list every third party that processes
              personal data on our behalf, what they do, and where they hold it.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800">
                <tr className="text-left text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <th className="px-4 py-3">Sub-processor</th>
                  <th className="px-4 py-3">What they do for us</th>
                  <th className="px-4 py-3">Data they may handle</th>
                  <th className="px-4 py-3">Where</th>
                  <th className="px-4 py-3">Agreement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-700 dark:bg-slate-800">
                {data.sub_processors.map((row) => (
                  <tr key={row.name}>
                    <td className="px-4 py-3 align-top">
                      <div className="font-medium text-slate-900 dark:text-slate-100">{row.name}</div>
                      {row.website && (
                        <a href={row.website} target="_blank" rel="noopener noreferrer"
                          className="mt-0.5 inline-flex items-center gap-1 text-xs text-blue-600 underline dark:text-blue-400">
                          <Globe className="w-3 h-3" /> website
                        </a>
                      )}
                    </td>
                    <td className="px-4 py-3 align-top text-slate-600 dark:text-slate-400">{row.purpose || "—"}</td>
                    <td className="px-4 py-3 align-top text-slate-600 dark:text-slate-400">{row.data_categories || "—"}</td>
                    <td className="px-4 py-3 align-top text-slate-600 dark:text-slate-400">{row.location || "—"}</td>
                    <td className="px-4 py-3 align-top">
                      {row.dpa_in_place ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" /> in place
                        </span>
                      ) : (
                        // Reported honestly. A register that claimed an agreement
                        // existed where none does would be worse than no register.
                        <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">not recorded</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubProcessorRegister;
