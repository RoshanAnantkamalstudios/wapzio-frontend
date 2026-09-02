import React from "react";
import { AlertTriangle, CheckCircle2, FileText, Info } from "lucide-react";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
import { lookupCmsPageBySlug } from "@/src/lib/cms.server";

/**
 * Renders a legal document from the CMS.
 *
 * These four pages used to be hardcoded React. Two things were wrong with that,
 * and both were invisible until someone looked:
 *
 *   The text customers read could only be changed by a deploy, so it shipped —
 *   and stayed — with "legal@[website_placeholder].com" and "[Office Address
 *   Placeholder]" live on the public site.
 *
 *   More seriously, the acceptance ledger hashes the CMS record. While the
 *   visible page came from a source file, every acceptance was proving agreement
 *   to a document nobody had ever seen. The hash has to cover the words on the
 *   screen or it proves nothing at all.
 *
 * Server-rendered so the text is in the initial HTML: a legal page that arrives
 * as a spinner is invisible to a crawler, and to anyone who saves the page.
 *
 * When the CMS has no record yet, the page says so plainly rather than 404ing.
 * A missing Terms page reads as a site that has none.
 */

interface LegalDocumentPageProps {
  slug: string;
  /** Shown before the CMS record exists, and used for the browser tab. */
  fallbackTitle: string;
}

const fmtDate = (value?: string) => {
  if (!value) return null;
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata",
    }).format(new Date(value));
  } catch {
    return null;
  }
};

const LegalDocumentPage = async ({ slug, fallbackTitle }: LegalDocumentPageProps) => {
  const lookup = await lookupCmsPageBySlug(slug);
  const page = lookup.status === "found" ? lookup.page : null;

  const title = page?.title || fallbackTitle;
  const updated = fmtDate(page?.updated_at as string | undefined);

  return (
    <main className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <Header />

      <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-24">
        <div className="mb-12 border-b border-slate-200 dark:border-slate-800 pb-8">
          <h1 className="text-4xl md:text-5xl font-black mb-6 text-slate-900 dark:text-white tracking-tight">
            {title}
          </h1>
          <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
            {updated && (
              <span className="flex items-center gap-2">
                <Info className="w-4 h-4 text-blue-500" /> Last updated: {updated}
              </span>
            )}
            <span className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-500" /> Governing law: India
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Jurisdiction: Courts at the registered office
            </span>
          </div>
        </div>

        {page?.content ? (
          <article
            className="legal-document max-w-none text-slate-700 dark:text-slate-300"
            dangerouslySetInnerHTML={{ __html: page.content as string }}
          />
        ) : (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-500/30 dark:bg-amber-500/10">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
            <div className="text-sm text-amber-900 dark:text-amber-200">
              <p className="font-semibold">This document has not been published yet.</p>
              <p className="mt-1">
                {lookup.status === "unavailable"
                  ? "It could not be loaded just now. Please try again shortly."
                  : "It is being finalised and will appear here once published."}{" "}
                In the meantime you can reach us through the contact details on our{" "}
                <a href="/grievance-redressal" className="underline">grievance page</a>.
              </p>
            </div>
          </div>
        )}
      </div>

      <LandingFooter />
    </main>
  );
};

export default LegalDocumentPage;
