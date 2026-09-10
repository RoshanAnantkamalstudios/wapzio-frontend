"use client";

import { getHelpCategoryBySlug, HELP_CATEGORIES } from "@/src/data/HelpCenterData";
import {
  ChevronDown,
  ChevronRight,
  Search,
  BookOpen,
  ArrowLeft,
  Sparkles,
  HelpCircle,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const HelpCategoryPage: React.FC<{ categorySlug: string }> = ({ categorySlug }) => {
  const category = getHelpCategoryBySlug(categorySlug);

  const [query, setQuery] = useState("");
  const [openArticle, setOpenArticle] = useState<string | null>(category?.articles[0]?.slug ?? null);

  const articles = category?.articles;

  const filteredArticles = useMemo(() => {
    if (!articles) return [];
    const q = query.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter(
      (a) => a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q)
    );
  }, [query, articles]);

  if (!category) return null;

  const otherCategories = HELP_CATEGORIES.filter((c) => c.slug !== category.slug);
  const Icon = category.icon;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50/70 via-white to-slate-50/80 text-slate-900 select-none pb-20 sm:pb-28">
      {/* ──── HERO HEADER ──── */}
      <section className="relative overflow-hidden pt-8 sm:pt-12 pb-10 sm:pb-14 px-4 sm:px-6 lg:px-10 border-b border-slate-100">
        <div className="max-w-5xl mx-auto">
          {/* Breadcrumb */}
          <nav className="text-xs font-bold text-slate-400 mb-6 flex items-center gap-2 flex-wrap">
            <Link
              href="/help_center"
              className="inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              <ArrowLeft size={13} />
              <span>Help Center</span>
            </Link>
            <ChevronRight size={13} className="text-slate-300" />
            <span className="text-slate-800 font-semibold">{category.title}</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0 shadow-sm">
                <Icon className="w-7 h-7" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-1.5 border border-emerald-100">
                  <span>{category.articles.length} Guides Available</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-black text-slate-950 tracking-tight leading-tight">
                  {category.title}
                </h1>
                <p className="text-sm sm:text-base text-slate-600 mt-1 max-w-xl font-normal leading-relaxed">
                  {category.description}
                </p>
              </div>
            </div>

            {/* Quick in-category search */}
            <div className="w-full md:w-72 shrink-0">
              <div className="relative flex items-center bg-white rounded-full shadow-md border border-slate-200/90 p-1 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
                <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${category.title}...`}
                  className="w-full h-9 px-2.5 bg-transparent text-slate-900 placeholder:text-slate-400 text-xs font-medium outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="p-1 mr-1 text-slate-400 hover:text-slate-600 rounded-full"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ──── CONTENT GRID: ARTICLES & SIDEBAR ──── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-10">
        
        {/* Main Article Accordion List */}
        <div className="space-y-4">
          {filteredArticles.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-10 text-center text-slate-500 shadow-sm">
              <HelpCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="font-semibold text-slate-700">No articles match &ldquo;{query}&rdquo;</p>
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-3 text-xs font-bold text-emerald-700 hover:underline"
              >
                Show all articles
              </button>
            </div>
          ) : (
            filteredArticles.map((article) => {
              const isOpen = openArticle === article.slug;
              return (
                <div
                  key={article.slug}
                  className={`rounded-3xl border transition-all duration-300 overflow-hidden ${
                    isOpen
                      ? "border-emerald-500/80 bg-white shadow-xl shadow-emerald-950/5 ring-1 ring-emerald-500/20"
                      : "border-slate-200/90 bg-white hover:border-slate-300 shadow-sm hover:shadow-md"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenArticle(isOpen ? null : article.slug)}
                    className="w-full flex items-center justify-between gap-4 px-6 sm:px-7 py-5 text-left cursor-pointer"
                  >
                    <div>
                      <span
                        className={`text-base sm:text-lg font-bold block transition-colors ${
                          isOpen ? "text-emerald-700" : "text-slate-900"
                        }`}
                      >
                        {article.title}
                      </span>
                      <span className="text-xs sm:text-sm text-slate-500 mt-1 block font-normal leading-relaxed">
                        {article.summary}
                      </span>
                    </div>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${
                        isOpen
                          ? "bg-emerald-50 text-emerald-700 rotate-180"
                          : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                      }`}
                    >
                      <ChevronDown size={16} />
                    </div>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="border-t border-slate-100 bg-slate-50/50"
                      >
                        <div className="px-6 sm:px-7 py-6 space-y-6">
                          {article.sections.map((section, idx) => (
                            <div key={idx} className="space-y-2">
                              {section.heading && (
                                <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                  <span>{section.heading}</span>
                                </h3>
                              )}
                              <div className="space-y-2 pl-3.5 border-l border-emerald-200/60">
                                {section.body.map((line, lineIdx) => (
                                  <p
                                    key={lineIdx}
                                    className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal"
                                  >
                                    {line}
                                  </p>
                                ))}
                              </div>
                              {section.image && (
                                <div className="mt-4 rounded-2xl border border-slate-200 overflow-hidden bg-white p-2 shadow-sm inline-block max-w-full">
                                  <Image
                                    src={section.image}
                                    alt={section.imageAlt || section.heading || article.title}
                                    width={640}
                                    height={400}
                                    className="w-full h-auto max-w-xl object-contain rounded-xl"
                                    unoptimized
                                  />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar: other categories */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 bg-white rounded-3xl border border-slate-200/90 p-5 shadow-lg shadow-slate-100/60 space-y-3">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-400">
              <BookOpen size={14} className="text-emerald-600" />
              <span>Other Categories</span>
            </div>
            <div className="flex flex-col gap-1.5">
              {otherCategories.map((c) => {
                const CatIcon = c.icon;
                return (
                  <Link
                    key={c.slug}
                    href={`/help_center/${c.slug}`}
                    className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/70 p-2.5 rounded-xl transition-all group"
                  >
                    <div className="w-7 h-7 rounded-lg bg-slate-100 group-hover:bg-emerald-100 group-hover:text-emerald-700 flex items-center justify-center shrink-0 transition-colors">
                      <CatIcon size={14} />
                    </div>
                    <span className="truncate">{c.title}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>

      </section>
    </div>
  );
};

export default HelpCategoryPage;
