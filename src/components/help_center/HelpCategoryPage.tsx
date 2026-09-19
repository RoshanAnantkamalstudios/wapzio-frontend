"use client";

import { ArrowLeft, ArrowRight, BookOpen, ChevronRight, Clock, HelpCircle, MessageCircle, Search, X } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";

import { getHelpCategoryBySlug, HELP_CATEGORIES, readingMinutes } from "@/src/data/HelpCenterData";

/**
 * A category's guides, as an index.
 *
 * This screen used to hold every article inline in an accordion, which meant a
 * setup guide with twenty steps, six payloads and four tables could only be read
 * by scrolling past the others, and could not be linked to, bookmarked or found by
 * search. Each article now has its own page; this page is the way in.
 */
const HelpCategoryPage: React.FC<{ categorySlug: string }> = ({ categorySlug }) => {
  const category = getHelpCategoryBySlug(categorySlug);

  const [query, setQuery] = useState("");

  if (!category) return null;

  // Not memoised: the article list is a module constant and the filter is a
  // handful of string compares, and wrapping it in useMemo stops the React
  // Compiler optimising the component at all (it cannot prove the dependency
  // never mutates).
  const q = query.trim().toLowerCase();
  const filteredArticles = q
    ? category.articles.filter(
        (article) =>
          article.title.toLowerCase().includes(q) ||
          article.summary.toLowerCase().includes(q) ||
          (article.tags || []).some((tag) => tag.toLowerCase().includes(q)) ||
          article.sections.some((section) => (section.heading || "").toLowerCase().includes(q)),
      )
    : category.articles;

  const otherCategories = HELP_CATEGORIES.filter((c) => c.slug !== category.slug);
  const Icon = category.icon;

  return (
    <div className="min-h-screen select-none bg-gradient-to-b from-slate-50/70 via-white to-slate-50/80 pb-20 text-slate-900 sm:pb-28">
      {/* ──── HERO HEADER ──── */}
      <section className="relative overflow-hidden border-b border-slate-100 px-4 pt-8 pb-10 sm:px-6 sm:pt-12 sm:pb-14 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-400">
            <Link
              href="/help_center"
              className="inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              <ArrowLeft size={13} />
              <span>Help Center</span>
            </Link>
            <ChevronRight size={13} className="text-slate-300" />
            <span className="font-semibold text-slate-800">{category.title}</span>
          </nav>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-700 shadow-sm">
                <Icon className="h-7 w-7" />
              </div>
              <div>
                <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  <span>
                    {category.articles.length} {category.articles.length === 1 ? "guide" : "guides"}
                  </span>
                </div>
                <h1 className="text-2xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">
                  {category.title}
                </h1>
                <p className="mt-1 max-w-xl text-sm font-normal leading-relaxed text-slate-600 sm:text-base">
                  {category.description}
                </p>
              </div>
            </div>

            {/* Quick in-category search */}
            <div className="w-full shrink-0 md:w-72">
              <div className="relative flex items-center rounded-full border border-slate-200/90 bg-white p-1 shadow-md transition-all focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20">
                <Search className="ml-3 h-4 w-4 shrink-0 text-slate-400" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={`Search ${category.title}...`}
                  className="h-9 w-full bg-transparent px-2.5 text-xs font-medium text-slate-900 outline-none placeholder:text-slate-400"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="mr-1 cursor-pointer rounded-full p-1 text-slate-400 hover:text-slate-600"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──── GUIDE LIST & SIDEBAR ──── */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[minmax(0,1fr)_272px]">
        <div className="min-w-0 space-y-3">
          {filteredArticles.length === 0 ? (
            <div className="rounded-3xl border border-slate-200/90 bg-white p-10 text-center text-slate-500 shadow-sm">
              <HelpCircle className="mx-auto mb-2 h-10 w-10 text-slate-300" />
              <p className="font-semibold text-slate-700">No guides match &ldquo;{query}&rdquo;</p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-3 cursor-pointer text-xs font-bold text-emerald-700 hover:underline"
              >
                Show all guides
              </button>
            </div>
          ) : (
            filteredArticles.map((article, idx) => (
              <Link
                key={article.slug}
                href={`/help_center/${category.slug}/${article.slug}`}
                className="group flex items-start gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg sm:gap-5 sm:p-6"
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-black text-slate-500 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                  {/* Numbered against the category's own order, not the filtered
                      one, so a search result keeps the step number it has on the
                      full list. */}
                  {category.articles.findIndex((item) => item.slug === article.slug) + 1 || idx + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold leading-snug text-slate-950 transition-colors group-hover:text-emerald-700 sm:text-lg">
                    {article.title}
                  </h2>
                  <p className="mt-1 text-[13.5px] font-normal leading-relaxed text-slate-600">{article.summary}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Clock size={11} /> {readingMinutes(article)} min
                    </span>
                    {(article.tags || []).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 uppercase tracking-wider text-slate-500"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <ArrowRight
                  size={16}
                  className="mt-1 shrink-0 text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-emerald-600"
                />
              </Link>
            ))
          )}
        </div>

        {/* Sidebar: other categories + support */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 space-y-4">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-lg shadow-slate-100/60">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                <BookOpen size={14} className="text-emerald-600" />
                <span>Other Categories</span>
              </div>
              <div className="mt-3 flex flex-col gap-1.5">
                {otherCategories.map((c) => {
                  const CatIcon = c.icon;
                  return (
                    <Link
                      key={c.slug}
                      href={`/help_center/${c.slug}`}
                      className="group flex items-center gap-2.5 rounded-xl p-2.5 text-xs font-semibold text-slate-600 transition-all hover:bg-emerald-50/70 hover:text-emerald-700 sm:text-sm"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 transition-colors group-hover:bg-emerald-100 group-hover:text-emerald-700">
                        <CatIcon size={14} />
                      </span>
                      <span className="truncate">{c.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-emerald-100 bg-emerald-50/70 p-5">
              <MessageCircle size={16} className="text-emerald-700" />
              <p className="mt-2 text-sm font-bold text-emerald-950">Need a hand?</p>
              <p className="mt-1 text-xs leading-relaxed text-emerald-900/80">
                Our team can walk through the setup with you on a call.
              </p>
              <a
                href="https://support.anantkamalsoftwarelabs.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
              >
                Contact support <ArrowRight size={12} />
              </a>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default HelpCategoryPage;
