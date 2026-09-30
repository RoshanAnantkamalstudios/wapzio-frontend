"use client";

import HomeImg from "@/public/assets/images/home.png";
import PlatformImg from "@/public/assets/images/platform.png";
import ProductLayout from "@/src/components/product/ProductLayout";
import ProductPageTemplate from "@/src/components/product/ProductPageTemplate";
import RelatedPages from "@/src/components/seo/RelatedPages";
import { ROUTES } from "@/src/constants";
import { useAppSelector } from "@/src/redux/hooks";
import { BrainCircuit, Headphones, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";

const AISupportPage = () => {
  const { t } = useTranslation();
  const setting = useAppSelector((state) => state.setting);

  return (
    <ProductLayout>
      <ProductPageTemplate
        hero={{
          badge: `${setting.app_name || t("app_name")} for Support`,
          title: "Let AI resolve your customer support chats 24/7",
          description: "Train an AI agent on your business documents (PDFs, Website, FAQs) to instantly answer customer questions. It's like having your best agent working around the clock.",
          secondaryCTA: { text: "Book a Demo", link: ROUTES.DefaultAction },
          image: HomeImg,
        }}
        features={[
          {
            title: "Self-Learning AI Knowledge",
            description: "Simply upload your existing manuals, PDFs, or website URLs. Our AI absorbs your business specifics in seconds to provide hyper-accurate answers.",
            image: PlatformImg,
            imageAlt: "AI Contextual Learning UI",
          },
          {
            title: "Human-Like Multilingual Support",
            description: "Help customers in their preferred language naturally. Your AI agent handles 100+ languages fluently, ensuring no customer is left behind.",
            image: PlatformImg,
            imageAlt: "AI Translation UI",
          },
        ]}
        useCases={[
          {
            title: "24/7 Agent Availability",
            description: "Never keep a customer waiting. Resolve common issues instantly at any time of day or night.",
            icon: <Sparkles className="w-10 h-10" />,
          },
          {
            title: "Seamless Human Handover",
            description: "Transition complex queries from AI to human agents with full context and history maintained.",
            icon: <Headphones className="w-10 h-10" />,
          },
          {
            title: "Knowledge Base Sync",
            description: "Train your AI on your PDFs, website, and FAQs to ensure hyper-accurate, brand-aligned answers.",
            icon: <BrainCircuit className="w-10 h-10" />,
          },
        ]}
        finalCTA={{
          title: "Scale your support, not your costs",
          description: "Businesses using WhatsApp CRM AI reduce support ticket volume by over 65% in the first month.",
          buttonText: "Deploy Your AI Support",
          buttonLink: "/register",
        }}
      />

      {/* ════════════════ AEO SECTION: AI SUPPORT AGENT DIRECT DEFINITION ════════════════ */}
      <section className="py-14 sm:py-16 bg-white border-t border-slate-100">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
          <div className="max-w-4xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200/80 mb-3.5 inline-block">
              Support Automation Overview
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight leading-tight mb-4">
              What Is an AI Support Agent?
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6">
              An AI Support Agent is an automated customer service assistant designed to answer recurring client questions, troubleshoot inquiries, and resolve support chats 24/7. Grounded in your business FAQs, manuals, and support documentation, it handles support-oriented conversations in real time and escalates complex issues to human agents with full conversation context.
            </p>
            <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-200/80">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-2">
                AI Support Agent vs AI WhatsApp Agent
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                While the AI Support Agent is focused on customer service and inquiry resolution, our{" "}
                <a
                  href="/ai-whatsapp-agent"
                  className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/40 hover:decoration-emerald-700 transition-colors"
                >
                  AI WhatsApp Agent
                </a>{" "}
                provides broader customer-facing capabilities including advanced RAG document retrieval, autonomous lead qualification, and end-to-end sales booking workflows.
              </p>
            </div>
          </div>
        </div>
      </section>

      <RelatedPages slug="ai_support_agent" />
    </ProductLayout>
  );
};

export default AISupportPage;
