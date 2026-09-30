"use client";

import React from "react";
import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { useAppSelector } from "@/src/redux/hooks";
import { getResolvedImageUrl } from "@/src/utils/image";
import { ArrowRight, Check, Sparkles, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  automationFaqItems,
  catalogNodesFallback,
  useCasesFallback,
} from "@/src/data/product";
import { Button } from "@/src/elements/ui/button";
import { AutomationPageProps } from "@/src/types/product";
import AutomationCatalog from "./components/AutomationCatalog";
import AutomationFAQs from "./components/AutomationFAQs";
import AutomationUseCases from "./components/AutomationUseCases";
import RelatedPages from "@/src/components/seo/RelatedPages";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

export default function AutomationPage({ pageData }: AutomationPageProps) {
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const page = pageData?.data;
  const isPageValid = page && page.status && page.dynamic_content;
  const dc = isPageValid ? page.dynamic_content : {};

  const hero = {
    badge: dc.hero?.badge || "No-Code Chatbot Builder",
    title:
      !dc.hero?.title || dc.hero?.title?.toLowerCase().includes("without any code")
        ? "No-Code WhatsApp Chatbot Builder"
        : dc.hero.title,
    subtitle:
      dc.hero?.subtitle || (
        <>
          Create smart WhatsApp chatbots using a simple drag-and-drop builder. Build advanced{" "}
          <Link href="/whatsapp-automation" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
            WhatsApp automation
          </Link>{" "}
          workflows, capture leads with native{" "}
          <Link href="/product/whatsapp_forms" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
            WhatsApp Forms
          </Link>
          , and deploy an{" "}
          <Link href="/ai-whatsapp-agent" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
            AI WhatsApp agent
          </Link>{" "}
          for natural conversational queries.
        </>
      ),
    button_text: dc.hero?.button_text || "Start Building For Free",
    button_url: dc.hero?.button_url || ROUTES.SignUp,
    button_2_text: "View Pricing Plans",
    button_2_url: ROUTES.BillingPlans,
    bullets: Array.isArray(dc.hero?.bullets)
      ? dc.hero.bullets
      : [
          "No credit card needed",
          "Built-in template integration",
          "API webhooks enabled",
        ],
    image: "/assets/images2/automation_builder_showcase.png",
  };

  const counters = [
    { count: "100%", title: "No-Code Visual Builder", desc: "Drag & drop canvas for custom workflows" },
    { count: "<50ms", title: "Instant Webhook Lookups", desc: "Real-time sync with CRM & databases" },
    { count: "24/7", title: "Autonomous Responses", desc: "Resolve customer inquiries without agents" },
    { count: "50+", title: "Visual Block Nodes", desc: "Buttons, lists, media, logic & API triggers" },
  ];

  const flowNodes = {
    badge: dc.flow_nodes?.badge || "Visual Blocks Directory",
    title: dc.flow_nodes?.title || "All Conversational Flow Nodes",
    description:
      dc.flow_nodes?.description ||
      "Connect simple, functional visual components to outline paths for any client inquiry. Filter nodes by core category to discover options.",
    nodes: Array.isArray(dc.flow_nodes?.nodes)
      ? dc.flow_nodes.nodes
      : catalogNodesFallback,
  };

  const useCases = {
    badge: dc.use_cases?.badge || "Use Cases",
    title: dc.use_cases?.title || "Proven Chatbot Flow Recipes",
    description:
      dc.use_cases?.description ||
      "Explore how standard node categories compile into production-ready visual automation sequences.",
    tabs: Array.isArray(dc.use_cases?.tabs)
      ? dc.use_cases.tabs
      : useCasesFallback,
  };

  const faqs = {
    badge: dc.faqs?.badge || "FAQs",
    title: dc.faqs?.title || "Got Questions about Chatbots & Flows?",
    items: Array.isArray(dc.faqs?.items) ? dc.faqs.items : automationFaqItems,
  };

  return (
    <ProductLayout>
      <div className="relative overflow-x-hidden bg-white text-slate-800 font-sans selection:bg-emerald-500 selection:text-white">
        
        {/* ════════════════ HERO SECTION ════════════════ */}
        <section className="relative pt-0 sm:pt-2 lg:pt-3 pb-14 sm:pb-20 lg:pb-22 overflow-hidden border-b border-slate-100 bg-gradient-to-b from-emerald-50/40 via-white to-slate-50/50">
          
          {/* Subtle Ambient Glow */}
          <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-emerald-400/10 blur-[120px] pointer-events-none" />
          <div className="absolute bottom-[-10%] left-[-5%] w-[450px] h-[450px] rounded-full bg-teal-400/10 blur-[120px] pointer-events-none" />
          
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-14 items-center">
              
              {/* ──── LEFT COLUMN: HERO CONTENT ──── */}
              <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
                <ScrollReveal variant="fade-up" duration={800}>
                  
                  {/* Badge */}
                  {hero.badge && (
                    <div
                      className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-5 shadow-md shadow-emerald-500/20"
                      style={{
                        background:
                          "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                      }}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{hero.badge}</span>
                    </div>
                  )}

                  {/* Title */}
                  <h1 className="text-3xl sm:text-4xl lg:text-[42px] xl:text-[46px] font-black text-slate-950 tracking-tight leading-[1.15] mb-4">
                    {hero.title.includes("Chatbot Builder") ? (
                      <>
                        {hero.title.split("Chatbot Builder")[0]}
                        <span className="bg-gradient-to-r from-[#059669] via-[#10B981] to-[#047857] bg-clip-text text-transparent">
                          Chatbot Builder
                        </span>
                        {hero.title.split("Chatbot Builder")[1]}
                      </>
                    ) : (
                      hero.title
                    )}
                  </h1>

                  {/* Subtitle */}
                  <p className="text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-xl mb-7">
                    {hero.subtitle}
                  </p>

                  {/* Dual CTA Action Row */}
                  <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 w-full sm:w-auto mb-7">
                    <Button
                      onClick={() =>
                        router.push(
                          isAuthenticated ? ROUTES.Dashboard : hero.button_url,
                        )
                      }
                      className="rounded-xl text-white font-bold text-base px-7 py-3.5 h-12 shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] border-none flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                      style={{
                        background:
                          "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                      }}
                    >
                      <Zap size={18} className="fill-white" />
                      <span>{hero.button_text}</span>
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => router.push(hero.button_2_url)}
                      className="rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-900 font-bold text-base px-6 py-3.5 h-12 shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer group w-full sm:w-auto"
                    >
                      <span>{hero.button_2_text}</span>
                      <ArrowRight size={15} className="text-slate-500 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all" />
                    </Button>
                  </div>

                  {/* Feature Bullet Points */}
                  {hero.bullets.length > 0 && (
                    <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-3 text-xs sm:text-sm font-semibold text-slate-700">
                      {hero.bullets.map((b: string, i: number) => (
                        <div key={i} className="inline-flex items-center gap-2">
                          <Check size={16} strokeWidth={3} className="text-[#059669] shrink-0" />
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>
                  )}

                </ScrollReveal>
              </div>

              {/* ──── RIGHT COLUMN: HERO VISUAL ──── */}
              <div className="lg:col-span-6 w-full flex justify-center lg:justify-end">
                <ScrollReveal variant="scale-up" duration={850} delay={150} className="w-full flex justify-center lg:justify-end">
                  <div className="relative w-full max-w-[580px] lg:max-w-[620px] xl:max-w-[660px] flex items-center justify-center pt-0 pb-2">
                    <Image
                      src={getResolvedImageUrl(hero.image)}
                      alt="Automation Flow Builder Workspace"
                      width={1200}
                      height={900}
                      priority
                      unoptimized
                      className="w-full h-auto min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] object-contain scale-[1.08] sm:scale-[1.10] origin-center transition-transform duration-500 hover:scale-[1.12]"
                    />
                  </div>
                </ScrollReveal>
              </div>

            </div>
          </div>
        </section>

        {/* ════════════════ METRICS STRIP ════════════════ */}
        <section className="bg-[#0B1120] border-y border-white/10 relative overflow-hidden text-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade" duration={700} className="w-full">
              <div className="grid grid-cols-2 lg:grid-cols-4 divide-y-0 sm:divide-y-0 divide-x-0 lg:divide-x divide-white/10 gap-y-6 sm:gap-y-8 lg:gap-y-0 py-6 sm:py-10">
                {counters.map((c: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex flex-col justify-center items-center sm:items-start px-3 sm:px-6 lg:px-8 hover:bg-white/[0.04] transition-colors text-center sm:text-left group"
                  >
                    <span className="text-2xl sm:text-3xl lg:text-5xl font-black text-emerald-400 tracking-tight leading-none mb-1.5 sm:mb-2.5 group-hover:scale-105 transition-transform duration-300 origin-center sm:origin-left inline-block">
                      {c.count}
                    </span>
                    <span className="text-xs sm:text-sm lg:text-base font-bold text-white leading-snug">
                      {c.title}
                    </span>
                    {c.desc && (
                      <span className="text-[11px] sm:text-xs text-slate-400 font-medium mt-1 leading-relaxed">
                        {c.desc}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        <AutomationCatalog flowNodes={flowNodes} />

        <AutomationUseCases useCases={useCases} />

        <RelatedPages slug="automation_builder" />

        <AutomationFAQs faqs={faqs} />
      </div>
    </ProductLayout>
  );
}
