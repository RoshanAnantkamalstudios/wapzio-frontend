"use client";

import React, { useState } from "react";
import { ChevronDown, MessageCircle, HelpCircle } from "lucide-react";
import { FaqProps } from "../../types/landingPage";
import ScrollReveal from "./ScrollReveal";

const Faq: React.FC<FaqProps> = ({ data }) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

  const faqs = (data.faqs || []).map((f) => f._id).filter(Boolean);

  const toggleAccordion = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  if (faqs.length === 0) return null;

  return (
    <section id="faqs" className="py-8 sm:py-10 lg:py-12 bg-[#f8fafc] select-none overflow-hidden relative">
      {/* Background Decorative Ambient Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[650px] h-[450px] bg-emerald-100/35 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-4xl mx-auto px-6 sm:px-8 lg:px-10">
        
        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={700}>
          <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 mb-4 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                {data.badge || "FREQUENTLY ASKED QUESTIONS"}
              </span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight leading-tight mb-4">
              {data.title || "Frequently Asked Questions"}
            </h2>
            
            {data.description && (
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto font-normal">
                {data.description}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* FAQ Accordion List */}
        <div className="space-y-3.5 sm:space-y-4">
          {faqs.map((item, index) => {
            const isOpen = activeIndex === index;
            return (
              <ScrollReveal key={index} variant="card" delay={index * 50} duration={600}>
                <div
                  className={`rounded-2xl sm:rounded-3xl border transition-all duration-300 overflow-hidden ${
                    isOpen
                      ? "bg-white border-emerald-400 shadow-[0_8px_30px_rgba(16,185,129,0.08)] ring-1 ring-emerald-400/30"
                      : "bg-white border-slate-200/90 shadow-[0_2px_12px_rgba(0,0,0,0.02)] hover:border-emerald-300/80 hover:shadow-[0_6px_20px_rgba(16,185,129,0.05)]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleAccordion(index)}
                    className="w-full flex items-center justify-between px-6 py-5 sm:px-7 sm:py-5.5 text-left cursor-pointer group gap-4 transition-colors"
                  >
                    <span
                      className={`text-base sm:text-[17px] font-bold leading-snug transition-colors ${
                        isOpen
                          ? "text-emerald-950"
                          : "text-slate-900 group-hover:text-emerald-900"
                      }`}
                    >
                      {item.title}
                    </span>
                    
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isOpen
                          ? "bg-emerald-600 text-white shadow-xs rotate-180"
                          : "bg-slate-100 text-slate-500 group-hover:bg-emerald-50 group-hover:text-emerald-600"
                      }`}
                    >
                      <ChevronDown className="w-4 h-4 transition-transform duration-300" />
                    </div>
                  </button>
                  
                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${
                      isOpen ? "max-h-[500px] opacity-100 pb-6 sm:pb-7" : "max-h-0 opacity-0"
                    }`}
                  >
                    <div className="px-6 sm:px-7 pt-3 border-t border-slate-100/90">
                      <p className="text-slate-600 text-sm sm:text-[15px] leading-relaxed font-normal">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Still Have Questions Contact Banner */}
        <ScrollReveal variant="fade-up" delay={150} duration={700}>
          <div className="mt-12 sm:mt-16 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-[0_4px_24px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/60 shadow-2xs">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                  Still have questions?
                </h4>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Can&apos;t find the answer you&apos;re looking for? Our team is available 24/7.
                </p>
              </div>
            </div>

            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById("connect") || document.getElementById("contact");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center gap-2 bg-[#00a884] hover:bg-[#008f6f] text-white px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/20 hover:shadow-lg transition-all active:scale-95 shrink-0 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Contact Support</span>
            </a>
          </div>
        </ScrollReveal>

      </div>
    </section>
  );
};

export default Faq;
