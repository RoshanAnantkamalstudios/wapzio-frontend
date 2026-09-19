"use client";

import {
  HELP_CATEGORIES,
  getFeaturedHelpArticles,
  getTotalArticleCount,
  readingMinutes,
  type HelpArticle,
} from "@/src/data/HelpCenterData";
import {
  Search,
  ArrowRight,
  Sparkles,
  BookOpen,
  X,
  FileText,
} from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";

/**
 * Search one article. Headings and tags are included because people search for the
 * thing they are stuck on — "signing", "COD", "131049" — which is a heading in a
 * guide, not words in its title.
 */
const matchesQuery = (article: HelpArticle, categoryTitle: string, q: string) =>
  article.title.toLowerCase().includes(q) ||
  article.summary.toLowerCase().includes(q) ||
  categoryTitle.toLowerCase().includes(q) ||
  (article.tags || []).some((tag) => tag.toLowerCase().includes(q)) ||
  article.sections.some((section) => (section.heading || "").toLowerCase().includes(q));

const HelpCenterHome: React.FC = () => {
  const [query, setQuery] = useState("");

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HELP_CATEGORIES;

    return HELP_CATEGORIES.map((category) => {
      const matchedArticles = category.articles.filter((article) => matchesQuery(article, category.title, q));
      return { ...category, articles: matchedArticles };
    }).filter((category) => category.articles.length > 0);
  }, [query]);

  const allMatchedArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const list: { categorySlug: string; categoryTitle: string; title: string; summary: string; slug: string }[] = [];
    HELP_CATEGORIES.forEach((cat) => {
      cat.articles.forEach((art) => {
        if (matchesQuery(art, cat.title, q)) {
          list.push({
            categorySlug: cat.slug,
            categoryTitle: cat.title,
            title: art.title,
            summary: art.summary,
            slug: art.slug,
          });
        }
      });
    });
    return list;
  }, [query]);

  const totalArticles = getTotalArticleCount();
  const featured = useMemo(() => getFeaturedHelpArticles(), []);

  return (
    <div className="min-h-screen bg-slate-50/70 select-none pt-2 sm:pt-4 lg:pt-5 pb-12 sm:pb-16 lg:pb-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ════════════════ HERO SHOWCASE BANNER CONTAINER ════════════════ */}
        <div className="relative w-full rounded-[28px] sm:rounded-[36px] lg:rounded-[44px] bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] p-6 sm:p-10 lg:p-14 overflow-hidden shadow-2xl shadow-emerald-950/25 border border-emerald-500/30 text-white text-center flex flex-col items-center">
          
          {/* Coordinate Grid Overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0f_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0f_1px,transparent_1px)] bg-[size:36px_36px] pointer-events-none" />
          
          {/* Ambient Radial Glows */}
          <div className="absolute -top-24 -left-24 w-80 h-80 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl pointer-events-none" />

          {/* Hand-Drawn Doodle Swirl Loop (Left) */}
          <div className="absolute top-20 left-4 sm:left-10 w-16 sm:w-24 h-16 sm:h-24 opacity-75 pointer-events-none hidden lg:block">
            <svg viewBox="0 0 100 100" fill="none" className="w-full h-full text-white/80">
              <path
                d="M 10 50 C 30 10, 60 10, 50 50 C 40 90, 80 80, 90 40"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </div>

          {/* Hand-Drawn Doodle Arrow (Right) */}
          <div className="absolute top-28 right-8 sm:right-16 w-14 sm:w-20 h-14 sm:h-20 opacity-80 pointer-events-none hidden lg:block">
            <svg viewBox="0 0 100 100" fill="none" className="w-full h-full text-white/90">
              <path
                d="M 20 20 C 50 30, 80 50, 70 80"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="4 4"
                fill="none"
              />
              <path
                d="M 55 78 L 72 82 L 74 65"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Header Content */}
          <div className="relative z-10 max-w-3xl mx-auto space-y-3 pt-2 mb-8 sm:mb-12">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight uppercase leading-[1.08]">
              Wapzio Help Center & Knowledge Base
            </h1>

            <p className="text-emerald-100/90 text-sm sm:text-base font-normal max-w-xl mx-auto leading-relaxed">
              Simple, transparent guides with everything you need to get started and scale on WhatsApp.
            </p>

            {/* Floating Search Input */}
            <div className="pt-4 max-w-xl mx-auto">
              <div className="relative flex items-center bg-white/15 backdrop-blur-md hover:bg-white/20 focus-within:bg-white rounded-full border border-white/30 focus-within:border-white shadow-xl transition-all p-1">
                <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 ml-1 text-white/80 focus-within:text-emerald-700">
                  <Search className="w-5 h-5" />
                </div>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for articles..."
                  className="w-full h-11 px-3 bg-transparent text-white focus:text-slate-950 placeholder:text-white/70 focus:placeholder:text-slate-400 font-medium text-sm sm:text-base outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="p-1.5 mr-1 text-white/70 hover:text-white focus-within:text-slate-500 rounded-full cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <p className="mt-3 text-xs sm:text-sm text-emerald-100/80 font-medium">
                {totalArticles} articles across {HELP_CATEGORIES.length} categories
              </p>
            </div>
          </div>

          {/* ════════════════ 6 CATEGORY WHITE CARDS ════════════════ */}
          <div className="relative z-10 w-full max-w-6xl mx-auto">
            {query ? (
              /* Search Results */
              <div className="bg-white rounded-[32px] p-6 sm:p-8 text-left text-slate-900 shadow-2xl border border-slate-100 max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-200">
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-emerald-600" />
                    <span>
                      Search Results for &ldquo;{query}&rdquo; ({allMatchedArticles.length})
                    </span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                  >
                    Clear Search
                  </button>
                </div>

                {allMatchedArticles.length === 0 ? (
                  <div className="py-10 text-center text-slate-500">
                    <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="font-semibold text-slate-800 text-base">
                      No articles found for &ldquo;{query}&rdquo;
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {allMatchedArticles.map((item, idx) => (
                      <Link
                        key={idx}
                        href={`/help_center/${item.categorySlug}/${item.slug}`}
                        className="block bg-slate-50/80 hover:bg-emerald-50/60 rounded-2xl border border-slate-200/80 hover:border-emerald-300 p-4 sm:p-5 transition-all group"
                      >
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100/60 px-2.5 py-0.5 rounded-full inline-block mb-1.5">
                          {item.categoryTitle}
                        </span>
                        <h3 className="text-base font-bold text-slate-950 group-hover:text-emerald-800 flex items-center justify-between">
                          <span>{item.title}</span>
                          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 group-hover:translate-x-1 transition-all" />
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                          {item.summary}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* 6 Category Cards Grid */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 text-left">
                {filteredCategories.map((category) => {
                  const Icon = category.icon;
                  return (
                    <Link
                      key={category.slug}
                      href={`/help_center/${category.slug}`}
                      className="group bg-white rounded-[30px] sm:rounded-[34px] border border-slate-100 shadow-2xl p-6 sm:p-7 text-slate-900 hover:-translate-y-1.5 hover:shadow-[0_25px_50px_rgba(0,0,0,0.25)] transition-all duration-300 flex flex-col justify-between overflow-hidden relative"
                    >
                      <div>
                        {/* Circular Icon (Matching Pricing Card Avatar) */}
                        <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center justify-center mb-5 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-xs">
                          <Icon className="w-6 h-6" />
                        </div>

                        {/* Category Title */}
                        <h3 className="text-xl font-bold text-slate-950 group-hover:text-emerald-700 transition-colors leading-tight mb-2">
                          {category.title}
                        </h3>

                        {/* Description */}
                        <p className="text-xs sm:text-sm font-normal text-slate-600 leading-relaxed">
                          {category.description}
                        </p>
                      </div>

                      {/* Bottom Article Count */}
                      <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-emerald-700">
                        <span>{category.articles.length} {category.articles.length === 1 ? "article" : "articles"}</span>
                        <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* ════════════════ START HERE: THE SETUP GUIDES ════════════════ */}
        {!query && featured.length > 0 && (
          <div className="mt-8 sm:mt-10">
            <div className="rounded-[28px] sm:rounded-[36px] border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xl shadow-slate-200/50">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-950 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-600" />
                    Start here — connect your store
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-slate-500 font-normal">
                    Shopify, WooCommerce or your own website — plus the templates and reminders that turn carts into
                    orders.
                  </p>
                </div>
                <Link
                  href="/help_center/commerce-connect-store"
                  className="text-xs font-bold text-emerald-700 hover:underline inline-flex items-center gap-1"
                >
                  See all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map(({ category, article, href }) => {
                  const Icon = category.icon;
                  return (
                    <Link
                      key={href}
                      href={href}
                      className="group flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-white hover:shadow-md"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 border border-slate-200 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 transition-colors">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-slate-900 group-hover:text-emerald-700 leading-snug">
                          {article.title}
                        </span>
                        <span className="mt-0.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          {readingMinutes(article)} min read
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default HelpCenterHome;
