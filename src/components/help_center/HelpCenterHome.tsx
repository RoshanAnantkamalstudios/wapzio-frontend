"use client";

import { HELP_CATEGORIES, getTotalArticleCount } from "@/src/data/HelpCenterData";
import { Search, MessageCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import React, { useMemo, useState } from "react";

const HelpCenterHome: React.FC = () => {
  const [query, setQuery] = useState("");

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HELP_CATEGORIES;

    return HELP_CATEGORIES.map((category) => {
      const matchedArticles = category.articles.filter(
        (article) =>
          article.title.toLowerCase().includes(q) ||
          article.summary.toLowerCase().includes(q) ||
          category.title.toLowerCase().includes(q)
      );
      return { ...category, articles: matchedArticles };
    }).filter((category) => category.articles.length > 0);
  }, [query]);

  const totalArticles = getTotalArticleCount();

  return (
    <div className="min-h-screen bg-[var(--soft-white)]">
      {/* Hero + Cards share one continuous green backdrop so the glass cards read as floating on it */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary-dark via-primary to-primary/80 pt-[calc(56px+(96-56)*((100vw-320px)/(1920-320)))] pb-[calc(72px+(140-72)*((100vw-320px)/(1920-320)))] px-4">
        <div className="absolute inset-0 pointer-events-none opacity-25 [background:radial-gradient(circle_at_20%_15%,white,transparent_35%),radial-gradient(circle_at_85%_75%,white,transparent_30%)]" />

        <div className="relative max-w-3xl mx-auto text-center">
          <h1 className="text-white font-black text-[calc(24px+(40-24)*((100vw-320px)/(1920-320)))] flex items-center justify-center gap-3 flex-wrap">
            Got Questions? Ask us anything <span aria-hidden>🙂</span>
          </h1>

          <div className="mt-8 relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/70" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for articles..."
              className="w-full h-13 rounded-full bg-white/15 backdrop-blur-md hover:bg-white/20 focus:bg-white text-white focus:text-slate-900 placeholder:text-white/70 focus:placeholder:text-slate-400 pl-12 pr-5 outline-none transition-colors border border-white/30 focus:border-white"
            />
          </div>

          <p className="mt-5 text-white/80 text-sm">
            {totalArticles} articles across {HELP_CATEGORIES.length} categories
          </p>
        </div>

        {/* Glassmorphic Category Cards */}
        <div className="relative max-w-5xl mx-auto mt-14 sm:mt-16">
          {filteredCategories.length === 0 ? (
            <div className="bg-white/10 backdrop-blur-xl border border-white/25 rounded-2xl p-10 text-center shadow-[0_8px_32px_rgba(0,0,0,0.15)]">
              <p className="text-white/80">No articles found for &ldquo;{query}&rdquo;.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {filteredCategories.map((category) => {
                const Icon = category.icon;
                return (
                  <Link
                    key={category.slug}
                    href={`/help_center/${category.slug}`}
                    className="group relative flex items-start gap-4 bg-white/10 backdrop-blur-xl border border-white/25 rounded-2xl p-5 sm:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.15)] hover:bg-white/20 hover:border-white/40 hover:-translate-y-1 transition-all duration-300 overflow-hidden"
                  >
                    {/* subtle glass sheen */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-transparent" />

                    <div className="relative shrink-0 w-11 h-11 rounded-xl bg-white/15 text-white flex items-center justify-center group-hover:bg-white group-hover:text-primary transition-colors backdrop-blur-sm border border-white/20">
                      <Icon className="w-5.5 h-5.5" />
                    </div>
                    <div className="relative min-w-0 flex-1">
                      <h3 className="font-bold text-white flex items-center gap-2">
                        {category.title}
                        <ArrowRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shrink-0" />
                      </h3>
                      <p className="text-sm text-white/75 mt-1 leading-relaxed">{category.description}</p>
                      <p className="text-xs text-white/60 mt-3 font-medium">{category.articles.length} articles</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Contact strip */}
      <section className="border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Still need help?</p>
              <p className="text-sm text-slate-500">Our support team is happy to assist you.</p>
            </div>
          </div>
          <a
            href="mailto:support@wapzio.com"
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors whitespace-nowrap"
          >
            Contact Support
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>
    </div>
  );
};

export default HelpCenterHome;
