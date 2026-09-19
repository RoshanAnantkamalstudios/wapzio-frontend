"use client";

import { InboxCounterProps } from "@/src/types/product";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import { Sparkles, TrendingUp } from "lucide-react";

export default function InboxCounter({
  counter,
}: InboxCounterProps) {
  const counterItems = Array.isArray(counter.counters) ? counter.counters : [];

  if (counterItems.length === 0) return null;

  return (
    <section className="relative py-16 sm:py-24 bg-white border-t border-slate-100 select-none overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center max-w-7xl mx-auto">
          
          {/* Left Column: Heading and Context */}
          <div className="lg:col-span-5 text-left">
            <ScrollReveal variant="fade-up" duration={800}>
              <div
                className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-5 shadow-md shadow-emerald-500/20"
                style={{
                  background:
                    "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{counter.badge || "Performance Impact"}</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight mb-4">
                {counter.title || "Grow Your Business on Solid Numbers"}
              </h2>

              {counter.subtitle && (
                <p className="text-base sm:text-lg font-normal text-slate-600 leading-relaxed">
                  {counter.subtitle}
                </p>
              )}
            </ScrollReveal>
          </div>

          {/* Right Column: Dynamic Light Metrics Row Cards */}
          <div className="lg:col-span-7 space-y-4 text-left">
            {counterItems.map((item: any, idx: number) => (
              <ScrollReveal
                key={idx}
                variant="fade-up"
                duration={750}
                delay={idx * 80}
              >
                <div className="p-5 sm:p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-emerald-300 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col sm:flex-row sm:items-center gap-5 group">
                  <div className="w-28 shrink-0 text-left">
                    <span className="text-3xl sm:text-4xl font-black bg-gradient-to-r from-[#059669] via-[#10B981] to-[#047857] bg-clip-text text-transparent leading-none font-mono tracking-tight group-hover:scale-105 transition-transform duration-300 inline-block origin-left">
                      {item.counts}
                    </span>
                  </div>
                  <div className="flex-1">
                    <span className="block text-base sm:text-lg font-bold text-slate-900 leading-snug group-hover:text-emerald-600 transition-colors">
                      {item.title}
                    </span>
                    <p className="text-xs sm:text-sm font-normal text-slate-500 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}

