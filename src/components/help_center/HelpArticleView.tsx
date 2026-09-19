"use client";

import { ArrowLeft, ArrowRight, BookOpen, ChevronRight, Clock, ListTree, MessageCircle, RefreshCw } from "lucide-react";
import Link from "next/link";
import React from "react";

import HelpBlocks, { Paragraphs, Screenshot } from "@/src/components/help_center/HelpBlocks";
import { getHelpArticle, readingMinutes } from "@/src/data/HelpCenterData";

/** "Step 2 — Add the store in Wapzio" → "step-2-add-the-store-in-wapzio" */
export const headingId = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const prettyDate = (iso?: string) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

/**
 * One guide, full length.
 *
 * Only the two slugs cross the server/client boundary: the category carries a
 * lucide icon, which is a function, and React cannot serialise that — passing the
 * whole object aborts the RSC stream halfway and leaves a blank page with a 200.
 * The data is already in this bundle, so looking it up here costs nothing.
 */
const HelpArticleView: React.FC<{ categorySlug: string; articleSlug: string }> = ({
  categorySlug,
  articleSlug,
}) => {
  const { category, article } = getHelpArticle(categorySlug, articleSlug);

  if (!category || !article) return null;

  const headings = article.sections.map((section) => section.heading).filter(Boolean) as string[];

  const index = category.articles.findIndex((item) => item.slug === article.slug);
  const previous = index > 0 ? category.articles[index - 1] : null;
  const next = index < category.articles.length - 1 ? category.articles[index + 1] : null;
  const siblings = category.articles.filter((item) => item.slug !== article.slug);
  const CategoryIcon = category.icon;

  return (
    <div className="min-h-screen select-none bg-gradient-to-b from-slate-50/70 via-white to-slate-50/80 pb-20 text-slate-900 sm:pb-28">
      {/* ──── HEADER ──── */}
      <section className="border-b border-slate-100 px-4 pt-8 pb-8 sm:px-6 sm:pt-12 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-400">
            <Link href="/help_center" className="text-emerald-700 hover:text-emerald-800 hover:underline">
              Help Center
            </Link>
            <ChevronRight size={13} className="text-slate-300" />
            <Link
              href={`/help_center/${category.slug}`}
              className="text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              {category.title}
            </Link>
            <ChevronRight size={13} className="text-slate-300" />
            <span className="max-w-full truncate font-semibold text-slate-800">{article.title}</span>
          </nav>

          <div className="max-w-3xl">
            <h1 className="text-2xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">
              {article.title}
            </h1>
            <p className="mt-3 text-[15px] leading-7 text-slate-600 sm:text-base">{article.summary}</p>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-slate-500">
                <Clock size={12} /> {readingMinutes(article)} min read
              </span>
              {article.updated && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-slate-500">
                  <RefreshCw size={12} /> Updated {prettyDate(article.updated)}
                </span>
              )}
              {(article.tags || []).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 uppercase tracking-wider text-emerald-700"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ──── BODY + RAIL ──── */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,1fr)_272px]">
        <article className="min-w-0">
          {/* On phones the contents list belongs above the article, collapsed. */}
          {headings.length > 1 && (
            <details className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 lg:hidden">
              <summary className="cursor-pointer text-xs font-bold uppercase tracking-wider text-slate-500">
                On this page ({headings.length})
              </summary>
              <div className="mt-3 flex flex-col gap-2">
                {headings.map((heading) => (
                  <a
                    key={heading}
                    href={`#${headingId(heading)}`}
                    className="text-sm font-semibold text-slate-600 hover:text-emerald-700"
                  >
                    {heading}
                  </a>
                ))}
              </div>
            </details>
          )}

          <div className="space-y-10">
            {article.sections.map((section, idx) => (
              <div
                key={idx}
                id={section.heading ? headingId(section.heading) : undefined}
                className="scroll-mt-28 space-y-4"
              >
                {section.heading && (
                  <h2 className="text-lg font-black tracking-tight text-slate-950 sm:text-xl">{section.heading}</h2>
                )}
                {!!section.body?.length && (
                  <div className="space-y-3">
                    <Paragraphs lines={section.body} />
                  </div>
                )}
                {section.image && <Screenshot src={section.image} alt={section.imageAlt || section.heading || article.title} />}
                {!!section.blocks?.length && <HelpBlocks blocks={section.blocks} />}
              </div>
            ))}
          </div>

          {/* ──── PREV / NEXT ──── */}
          {(previous || next) && (
            <div className="mt-12 grid gap-3 border-t border-slate-200 pt-8 sm:grid-cols-2">
              {previous ? (
                <Link
                  href={`/help_center/${category.slug}/${previous.slug}`}
                  className="group rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-emerald-300 hover:shadow-md"
                >
                  <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <ArrowLeft size={12} /> Previous
                  </span>
                  <span className="mt-1 block text-sm font-bold text-slate-800 group-hover:text-emerald-700">
                    {previous.title}
                  </span>
                </Link>
              ) : (
                <span className="hidden sm:block" />
              )}
              {next && (
                <Link
                  href={`/help_center/${category.slug}/${next.slug}`}
                  className="group rounded-2xl border border-slate-200 bg-white p-4 text-right transition-all hover:border-emerald-300 hover:shadow-md sm:col-start-2"
                >
                  <span className="flex items-center justify-end gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Next <ArrowRight size={12} />
                  </span>
                  <span className="mt-1 block text-sm font-bold text-slate-800 group-hover:text-emerald-700">
                    {next.title}
                  </span>
                </Link>
              )}
            </div>
          )}
        </article>

        {/* ──── STICKY RAIL ──── */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 space-y-4">
            {headings.length > 1 && (
              <nav className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <ListTree size={13} className="text-emerald-600" />
                  <span>On this page</span>
                </div>
                <div className="mt-3 flex flex-col gap-2.5">
                  {headings.map((heading) => (
                    <a
                      key={heading}
                      href={`#${headingId(heading)}`}
                      className="text-[13px] font-semibold leading-snug text-slate-600 transition-colors hover:text-emerald-700"
                    >
                      {heading}
                    </a>
                  ))}
                </div>
              </nav>
            )}

            {siblings.length > 0 && (
              <nav className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <CategoryIcon size={13} className="text-emerald-600" />
                  <span>More in {category.title}</span>
                </div>
                <div className="mt-3 flex flex-col gap-2.5">
                  {siblings.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/help_center/${category.slug}/${item.slug}`}
                      className="text-[13px] font-semibold leading-snug text-slate-600 transition-colors hover:text-emerald-700"
                    >
                      {item.title}
                    </Link>
                  ))}
                </div>
              </nav>
            )}

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
              <MessageCircle size={16} className="text-emerald-700" />
              <p className="mt-2 text-sm font-bold text-emerald-950">Still stuck?</p>
              <p className="mt-1 text-xs leading-relaxed text-emerald-900/80">
                Tell support the store name and the cart or order number, and we can follow that one order end to
                end.
              </p>
              {/* The same support desk the footer links to, so there is one front door. */}
              <a
                href="https://support.anantkamalsoftwarelabs.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
              >
                Contact support <ArrowRight size={12} />
              </a>
            </div>

            <Link
              href="/help_center"
              className="flex items-center gap-2 px-1 text-xs font-bold text-slate-500 hover:text-emerald-700"
            >
              <BookOpen size={13} /> All help articles
            </Link>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default HelpArticleView;
