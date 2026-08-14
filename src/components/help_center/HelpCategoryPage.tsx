"use client";

import { getHelpCategoryBySlug, HELP_CATEGORIES } from "@/src/data/HelpCenterData";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useMemo, useState } from "react";

/**
 * Takes the slug rather than the category object. Each category carries an `icon`
 * that is a lucide-react component, and a function cannot cross the server/client
 * boundary as a prop — passing the object threw on every request and left the page
 * with no rendered content. See the note in app/help_center/[category]/page.tsx.
 *
 * The lookup is free: this module already imports HELP_CATEGORIES for the "other
 * categories" list, so the data is in the client bundle either way.
 */
const HelpCategoryPage: React.FC<{ categorySlug: string }> = ({ categorySlug }) => {
  const category = getHelpCategoryBySlug(categorySlug);

  const [query, setQuery] = useState("");
  const [openArticle, setOpenArticle] = useState<string | null>(category?.articles[0]?.slug ?? null);

  const articles = category?.articles;

  const filteredArticles = useMemo(() => {
    if (!articles) return [];
    const q = query.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter((a) => a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q));
  }, [query, articles]);

  // Unreachable in practice — the route 404s an unknown slug before rendering —
  // but the lookup is typed as optional, and this keeps the hooks above it
  // unconditional, which the rules of hooks require.
  if (!category) return null;

  const otherCategories = HELP_CATEGORIES.filter((c) => c.slug !== category.slug);
  const Icon = category.icon;

  return (
    <div className="min-h-screen bg-[var(--soft-white)]">
      {/* Hero */}
      <section className="bg-gradient-to-b from-primary-dark to-primary pt-[calc(40px+(64-40)*((100vw-320px)/(1920-320)))] pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <nav className="text-xs text-white/70 mb-4 flex items-center gap-1.5 flex-wrap">
            <Link href="/help_center" className="hover:text-white transition-colors">
              Help Center
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white">{category.title}</span>
          </nav>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/15 text-white flex items-center justify-center shrink-0">
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-white font-black text-2xl sm:text-3xl">{category.title}</h1>
              <p className="text-white/80 text-sm mt-1">{category.description}</p>
            </div>
          </div>

          <div className="mt-6 relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-white/70" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search in ${category.title}...`}
              className="w-full h-11 rounded-full bg-white/20 hover:bg-white/25 focus:bg-white text-white focus:text-slate-900 placeholder:text-white/70 focus:placeholder:text-slate-400 pl-11 pr-4 text-sm outline-none transition-colors border border-white/30 focus:border-white"
            />
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-10">
        <div className="space-y-4">
          {filteredArticles.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">No articles match your search.</div>
          ) : (
            filteredArticles.map((article) => {
              const isOpen = openArticle === article.slug;
              return (
                <div
                  key={article.slug}
                  className={`rounded-2xl border transition-all duration-300 ${
                    isOpen ? "border-primary bg-primary/5 shadow-sm" : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <button
                    onClick={() => setOpenArticle(isOpen ? null : article.slug)}
                    className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-5 text-left"
                  >
                    <div>
                      <span className={`font-bold block ${isOpen ? "text-primary" : "text-slate-900"}`}>{article.title}</span>
                      <span className="text-sm text-slate-500 mt-1 block">{article.summary}</span>
                    </div>
                    <ChevronDown size={18} className={`shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180 text-primary" : "text-slate-400"}`} />
                  </button>

                  <div className={`overflow-hidden transition-all duration-300 ${isOpen ? "max-h-[5000px] pb-6" : "max-h-0"}`}>
                    <div className="px-5 sm:px-6 space-y-5">
                      {article.sections.map((section, idx) => (
                        <div key={idx}>
                          {section.heading && <h3 className="font-bold text-slate-800 text-sm mb-2">{section.heading}</h3>}
                          <div className="space-y-1.5">
                            {section.body.map((line, lineIdx) => (
                              <p key={lineIdx} className="text-sm text-slate-600 leading-relaxed">
                                {line}
                              </p>
                            ))}
                          </div>
                          {section.image && (
                            <div className="mt-3 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 inline-block max-w-full">
                              <Image
                                src={section.image}
                                alt={section.imageAlt || section.heading || article.title}
                                width={640}
                                height={400}
                                className="w-full h-auto max-w-xl object-contain"
                                unoptimized
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar: other categories */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Other Categories</h4>
            <div className="flex flex-col gap-1">
              {otherCategories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/help_center/${c.slug}`}
                  className="text-sm text-slate-600 hover:text-primary hover:bg-primary/5 px-3 py-2 rounded-lg transition-colors"
                >
                  {c.title}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
};

export default HelpCategoryPage;
