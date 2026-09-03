import type { Metadata } from "next";
import Link from "next/link";
import { FileText, AlertTriangle } from "lucide-react";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
import { buildMarketingMetadata } from "@/src/lib/seo";
import { lookupCmsPageBySlug } from "@/src/lib/cms.server";

/*
 * The index the contracts actually point at.
 *
 * The Terms and the Order Form both incorporate documents "available at
 * https://<host>/legal/". Until now that URL resolved to nothing, which is a
 * quiet but real problem: a contract that incorporates a document by reference
 * has to make it available, and a dead link is the first thing a counterparty
 * arguing they were never shown a clause will point at.
 *
 * Each row is checked against the CMS rather than hard-coded as present. A page
 * that lists ten documents and delivers seven is worse than one that says which
 * three have not been published yet.
 */

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/legal",
    fallbackTitle: "Legal",
    fallbackDescription: "Every agreement, policy and notice that governs use of the platform.",
  });
}

const GROUPS: { heading: string; note: string; documents: { slug: string; title: string; blurb: string }[] }[] = [
  {
    heading: "The agreement",
    note: "These bind you when you use the service. Where they conflict, the order of precedence is set out in the Terms.",
    documents: [
      { slug: "terms-and-conditions", title: "Terms of Service", blurb: "The main agreement: what we provide, what you are responsible for, and how liability is allocated." },
      { slug: "data-processing-agreement", title: "Data Processing Agreement", blurb: "How we handle personal data on your instructions, and the safeguards that apply. Required by DPDP s.8(2)." },
      { slug: "acceptable-use-policy", title: "Acceptable Use Policy", blurb: "What may and may not be sent, and how breaches are enforced." },
      { slug: "whatsapp-consent-policy", title: "WhatsApp Consent, Opt-In & Messaging Policy", blurb: "The consent rules that apply to every message you send." },
      { slug: "meta-flow-down-addendum", title: "Meta / WhatsApp Flow-Down Addendum", blurb: "Meta's terms, passed down to you. Meta's decisions about your account are outside our control." },
      { slug: "service-level-agreement", title: "Service Level Agreement", blurb: "Uptime, support response targets and service credits." },
    ],
  },
  {
    heading: "Privacy and data protection",
    note: "How personal data is handled, and how anyone can exercise their rights over it.",
    documents: [
      { slug: "privacy-policy", title: "Privacy Policy", blurb: "What we collect, why, who we share it with, and how long we keep it." },
      { slug: "dpdp-notice", title: "DPDP Notice", blurb: "The itemised notice required by section 5 of the Digital Personal Data Protection Act, 2023." },
      { slug: "cookie-policy", title: "Cookie Policy", blurb: "What we set in your browser and how to control it." },
      { slug: "sub-processors", title: "Sub-processor register", blurb: "Every third party that handles personal data on our behalf, and where it sits." },
    ],
  },
  {
    heading: "Complaints, rights and money",
    note: "The routes that exist for you to raise something with us.",
    documents: [
      { slug: "grievance-redressal-notice", title: "Grievance Redressal & Intermediary Compliance Notice", blurb: "Our Grievance Officer, the complaint route, and our 24-hour and 15-day commitments." },
      { slug: "refund-policy", title: "Refund, Cancellation & Chargeback Policy", blurb: "When money comes back, when it does not, and how to cancel." },
    ],
  },
];

/*
 * `sub-processors` is a live register rendered from Settings, not a CMS page, so
 * it is treated as always available. Everything else is only listed as available
 * once a published record actually exists.
 */
const ALWAYS_AVAILABLE = new Set(["sub-processors"]);

const LegalIndexPage = async () => {
  const slugs = GROUPS.flatMap((group) => group.documents.map((doc) => doc.slug));
  const lookups = await Promise.all(
    slugs.map(async (slug) => {
      if (ALWAYS_AVAILABLE.has(slug)) return [slug, true] as const;
      const result = await lookupCmsPageBySlug(slug);
      return [slug, result.status === "found"] as const;
    })
  );
  const available = new Map(lookups);
  const missing = lookups.filter(([, found]) => !found).length;

  return (
    <main className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <Header />

      <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-24">
        <div className="mb-10 border-b border-slate-200 dark:border-slate-800 pb-8">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">Legal</h1>
          <p className="mt-4 max-w-2xl text-slate-600 dark:text-slate-400">
            Every agreement, policy and notice that governs use of this platform. Each is a versioned document — when one
            changes materially you are asked to accept the new version rather than being taken to have agreed to it by
            carrying on.
          </p>
        </div>

        {missing > 0 && (
          <div className="mb-8 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <p className="text-sm text-amber-900 dark:text-amber-200">
              {missing === 1 ? "One document is" : `${missing} documents are`} still being finalised and{" "}
              {missing === 1 ? "is" : "are"} marked below. In the meantime you can reach us through the{" "}
              <Link href="/grievance-redressal" className="underline">
                grievance page
              </Link>
              .
            </p>
          </div>
        )}

        <div className="space-y-10">
          {GROUPS.map((group) => (
            <section key={group.heading}>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{group.heading}</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{group.note}</p>

              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {group.documents.map((doc) => {
                  const found = available.get(doc.slug);
                  const body = (
                    <>
                      <div className="flex items-center gap-2">
                        <FileText className={`h-4 w-4 shrink-0 ${found ? "text-indigo-500" : "text-slate-400"}`} />
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{doc.title}</span>
                        {!found && (
                          <span className="ml-auto rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
                            not yet published
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{doc.blurb}</p>
                    </>
                  );

                  return (
                    <li key={doc.slug}>
                      {found ? (
                        <Link
                          href={`/${doc.slug}`}
                          className="block h-full rounded-xl border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-800/60 dark:hover:border-slate-700"
                        >
                          {body}
                        </Link>
                      ) : (
                        <div className="h-full rounded-xl border border-dashed border-slate-300 bg-white/50 p-4 dark:border-slate-700 dark:bg-slate-800/30">
                          {body}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        <p className="mt-12 border-t border-slate-200 pt-6 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          Exercising a right over your personal data, or making a complaint, does not require an account. Use the{" "}
          <Link href="/data-request" className="underline">
            data request form
          </Link>{" "}
          or the{" "}
          <Link href="/grievance-redressal" className="underline">
            grievance form
          </Link>
          .
        </p>
      </div>

      <LandingFooter />
    </main>
  );
};

export default LegalIndexPage;
