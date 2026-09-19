"use client";

import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { useAppSelector } from "@/src/redux/hooks";
import { getResolvedImageUrl } from "@/src/utils/image";
import {
  ArrowRight,
  CheckCircle2,
  Layers,
  Megaphone,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

import {
  ctwaFaq,
  ctwaFeatures,
  ctwaStepLaunch,
  ctwaStructure,
} from "@/src/data/product";
import { Button } from "@/src/elements/ui/button";
import { CtwaPageProps } from "@/src/types/product";
import CtwaFAQs from "./components/CtwaFAQs";
import CtwaFeatures from "./components/CtwaFeatures";
import CtwaStructure from "./components/CtwaStructure";
import CtwaWizard from "./components/CtwaWizard";
import RelatedPages from "@/src/components/seo/RelatedPages";

export default function CtwaPage({ pageData }: CtwaPageProps) {
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const page = pageData?.data;
  const isPageValid = page && page.status && page.dynamic_content;
  const dc = isPageValid ? page.dynamic_content : {};

  const primaryColor = "#059669";

  const hero = {
    badge: dc.hero?.badge || "Click to WhatsApp Ads (CTWA)",
    title:
      !dc.hero?.title || dc.hero?.title?.toLowerCase().includes("turn facebook")
        ? "Click-to-WhatsApp Ads for High-Converting Lead Generation"
        : dc.hero.title,
    description:
      dc.hero?.description ||
      "Create, manage, and optimize ad campaigns that open WhatsApp chats directly. Target the right audience, track performance in real-time, and convert leads faster.",
    button_text: dc.hero?.button_text || "Launch Your First Campaign",
    button_url: dc.hero?.button_url || ROUTES.SignUp,
    button_2_text: dc.hero?.button_2_text || "Explore Features",
    bullets: Array.isArray(dc.hero?.bullets)
      ? dc.hero.bullets
      : ["Facebook & Instagram Ads", "3-Step Wizard", "Real-Time ROAS & Analytics"],
    image: dc.hero?.image || dc.hero?.side_image || null,
  };

  const structure = {
    badge: dc.structure?.badge || "Structure",
    title: dc.structure?.title || "Campaign hierarchy, visualized",
    subtitle:
      dc.structure?.subtitle ||
      "Three levels that define your ad strategy — from broad targeting to precise creative delivery.",
    steps: Array.isArray(dc.structure?.steps)
      ? dc.structure.steps
      : ctwaStructure,
  };

  const features = {
    badge: dc.features?.badge || "Features",
    title: dc.features?.title || "Built for campaign success",
    items: Array.isArray(dc.features?.items) ? dc.features.items : ctwaFeatures,
  };

  const stepsLaunch = {
    badge: dc.steps_launch?.badge || "Wizard",
    title: dc.steps_launch?.title || "Three simple steps to launch",
    description:
      dc.steps_launch?.description ||
      "From concept to live campaign in minutes.",
    steps: Array.isArray(dc.steps_launch?.steps)
      ? dc.steps_launch.steps
      : ctwaStepLaunch,
  };

  const faqs = {
    badge: dc.faqs?.badge || "FAQs",
    title: dc.faqs?.title || "Click to WhatsApp Ads — common questions",
    items: Array.isArray(dc.faqs?.items) ? dc.faqs.items : ctwaFaq,
  };

  const counters = [
    { value: "4.8x", label: "Average ROAS", desc: "Direct WhatsApp ads convert 3x higher than websites" },
    { value: "1-Click", label: "Chat Initiation", desc: "Users land straight into automated chat flows" },
    { value: "100%", label: "Meta Ads Integration", desc: "Direct integration with Facebook & Instagram Ads" },
    { value: "80%", label: "Lower Acquisition Cost", desc: "Cut drop-offs from slow external landing pages" },
  ];

  return (
    <ProductLayout>
      <div className="relative overflow-x-hidden bg-white text-slate-800 font-sans text-left select-none">
        
        {/* ──── HERO SECTION ──── */}
        <section className="relative pt-0 sm:pt-2 lg:pt-3 pb-8 sm:pb-10 overflow-hidden">
          {/* Subtle Ambient Background Mesh */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-emerald-50/60 via-transparent to-transparent pointer-events-none -z-10" />
          <div className="absolute top-10 left-1/4 w-72 h-72 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute top-20 right-1/4 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl pointer-events-none -z-10" />

          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            
            {/* ──── TITLE & CTAS ABOVE (CENTERED) ──── */}
            <ScrollReveal variant="fade-up" duration={700}>
              <div className="text-center max-w-5xl mx-auto flex flex-col items-center">
                {/* Pill Badge */}
                <div
                  className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-3.5 shadow-md shadow-emerald-500/20"
                  style={{
                    background:
                      "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{hero.badge}</span>
                </div>

                {/* Main Headline (Clean 2-line layout) */}
                <h1 className="text-3xl sm:text-4xl lg:text-[46px] xl:text-[52px] font-black text-slate-950 tracking-tight leading-[1.15] mb-4 max-w-5xl mx-auto">
                  <span className="block">Turn Facebook &amp; Instagram Ads</span>
                  <span className="block text-emerald-700">
                    into Live WhatsApp Conversations
                  </span>
                </h1>

                {/* Subtitle */}
                <p className="text-base sm:text-lg lg:text-xl font-normal text-slate-600 leading-relaxed mb-6 max-w-2xl">
                  {hero.description}
                </p>

                {/* Dual Rounded CTAs */}
                <div className="flex flex-wrap justify-center items-center gap-3.5 mb-6 w-full sm:w-auto">
                  <Button
                    onClick={() =>
                      router.push(
                        isAuthenticated ? ROUTES.Dashboard : hero.button_url,
                      )
                    }
                    className="rounded-full text-white font-bold text-sm sm:text-base px-8 py-3.5 h-12 shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.02] active:scale-95 border-none flex items-center justify-center gap-2 cursor-pointer"
                    style={{
                      background:
                        "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                    }}
                  >
                    <Zap size={16} className="fill-white" />
                    <span>{hero.button_text}</span>
                  </Button>

                  <Button
                    onClick={() => {
                      const el = document.getElementById("ctwa-features");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-900 font-bold text-sm sm:text-base px-7 py-3.5 h-12 transition-all hover:scale-[1.02] border border-slate-200/80 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <TrendingUp size={16} className="text-emerald-700" />
                    <span>{hero.button_2_text}</span>
                  </Button>
                </div>

                {/* Checkmark Feature Pills */}
                {hero.bullets.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-2.5">
                    {hero.bullets.map((bullet: string, idx: number) => (
                      <div
                        key={idx}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-50 px-3.5 py-1.5 rounded-full border border-slate-200/70 shadow-2xs"
                      >
                        <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                        <span>{bullet}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </ScrollReveal>

            {/* ──── WIDE SHOWCASE MOCKUP CARD BELOW ──── */}
            <ScrollReveal
              variant="scale-up"
              duration={800}
              delay={150}
              className="w-full flex justify-center mt-7 sm:mt-9"
            >
              <div className="relative w-full max-w-5xl rounded-3xl sm:rounded-[36px] p-5 sm:p-7 lg:p-9 bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] border border-emerald-500/30 shadow-2xl shadow-emerald-950/25 overflow-hidden group">
                {/* Background Grid Lines Texture */}
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)",
                    backgroundSize: "32px 32px",
                  }}
                />

                {/* Radial Glow Orbs */}
                <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-400/25 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-400/20 rounded-full blur-3xl pointer-events-none" />

                {/* Top Floating Glass Pills */}
                <div className="relative z-10 flex items-center justify-between gap-2 mb-4 sm:mb-5">
                  <div className="inline-flex items-center gap-2 bg-slate-900/60 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15 text-white text-xs font-bold shadow-lg">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Live Meta Ads Flow</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20 text-white text-xs font-bold shadow-lg">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-300" />
                    <span>4.8x Average ROAS</span>
                  </div>
                </div>

                {/* Inner White Mockup Frame - Sized Generously with aspect-[16/9] and object-contain */}
                <div className="relative z-10 w-full aspect-[16/10] sm:aspect-[16/9] md:aspect-[16/8.5] rounded-2xl sm:rounded-3xl overflow-hidden bg-white shadow-2xl border border-white/20 p-3 sm:p-5 flex items-center justify-center">
                  <Image
                    src={getResolvedImageUrl(hero.image)}
                    alt={hero.title || "CTWA Campaign Dashboard"}
                    fill
                    priority
                    unoptimized
                    className="object-contain p-2 sm:p-3 rounded-2xl group-hover:scale-[1.015] transition-transform duration-500"
                  />
                </div>

                {/* Bottom Status Bar */}
                <div className="relative z-10 mt-4 sm:mt-5 flex items-center justify-between text-white/90 text-xs font-semibold px-2">
                  <span className="flex items-center gap-1.5 text-emerald-200">
                    <ShieldCheck size={15} className="text-emerald-300" />
                    Direct Meta Graph Ads API Integration
                  </span>
                  <span className="text-white/60 font-mono text-[11px] hidden sm:inline-block">
                    Instant Lead Qualification & Routing
                  </span>
                </div>
              </div>
            </ScrollReveal>

          </div>
        </section>

        {/* ──── PERFORMANCE COUNTERS STRIP (Dark #0B1120) ──── */}
        <section className="bg-[#0B1120] text-white py-8 border-y border-slate-800 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#10B981_1px,transparent_1px)] [background-size:24px_24px]" />
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
            <ScrollReveal variant="fade-up" duration={700}>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-slate-800">
                {counters.map((c, idx) => (
                  <div key={idx} className={`flex flex-col items-center ${idx > 0 ? "pt-6 md:pt-0" : ""}`}>
                    <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 font-mono tracking-tight">
                      {c.value}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-white mt-1">
                      {c.label}
                    </span>
                    <span className="text-xs text-slate-400 font-medium mt-1 leading-relaxed">
                      {c.desc}
                    </span>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* ════════════════ AEO ANSWER SECTIONS: HOW CTWA WORKS & USE CASES ════════════════ */}
        <section className="py-14 sm:py-20 bg-white border-t border-slate-100 text-left">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="max-w-4xl mx-auto">
              {/* Direct Overview & How It Works */}
              <ScrollReveal variant="fade-up" duration={700}>
                <div className="mb-12">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200/80 mb-3.5 inline-block">
                    Direct Overview
                  </span>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950 tracking-tight leading-tight mb-4">
                    How Click-to-WhatsApp Ads Work
                  </h2>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8">
                    Click-to-WhatsApp Ads (CTWA) connect paid Meta advertising (Facebook and Instagram) directly to live WhatsApp conversations. Instead of sending ad traffic to traditional web landing pages with high drop-off rates, tapping the ad CTA instantly launches a pre-configured WhatsApp chat.
                  </p>

                  <div className="bg-slate-50/80 border border-slate-200/80 rounded-3xl p-6 sm:p-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm">
                      <div className="bg-white p-4 rounded-2xl border border-slate-200/70 shadow-2xs">
                        <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center mb-2">1</span>
                        <h3 className="font-bold text-slate-900 mb-1">Ad Impression</h3>
                        <p className="text-slate-600 text-xs">Targeted customer sees your ad on Facebook or Instagram Feed / Reels.</p>
                      </div>

                      <div className="bg-white p-4 rounded-2xl border border-slate-200/70 shadow-2xs">
                        <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center mb-2">2</span>
                        <h3 className="font-bold text-slate-900 mb-1">1-Click Tap</h3>
                        <p className="text-slate-600 text-xs">Customer taps "Send WhatsApp Message" CTA with pre-filled ice-breaker text.</p>
                      </div>

                      <div className="bg-white p-4 rounded-2xl border border-slate-200/70 shadow-2xs">
                        <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center mb-2">3</span>
                        <h3 className="font-bold text-slate-900 mb-1">Automated Greeting</h3>
                        <p className="text-slate-600 text-xs">Wapzio chatbot or AI agent greets the user instantly and identifies ad context.</p>
                      </div>

                      <div className="bg-white p-4 rounded-2xl border border-slate-200/70 shadow-2xs">
                        <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center mb-2">4</span>
                        <h3 className="font-bold text-slate-900 mb-1">Lead Conversion</h3>
                        <p className="text-slate-600 text-xs">Customer completes order, books a meeting, or routes to human sales agents.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* What CTWA Can Be Used For */}
              <ScrollReveal variant="fade-up" duration={750} delay={100}>
                <div className="border-t border-slate-100 pt-10">
                  <h3 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight mb-6">
                    What Can Click-to-WhatsApp Ads Be Used For?
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200/70">
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 mb-1.5 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        Direct Lead Capture &amp; Qualification
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Capture verified WhatsApp phone numbers automatically while interactive menus or AI agents qualify prospect intent.
                      </p>
                    </div>

                    <div className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200/70">
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 mb-1.5 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        Instant 24/7 Automated Greetings
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Engage buyers within 2 seconds of opening chat, answering product inquiries and dispatching brochures without human delay.
                      </p>
                    </div>

                    <div className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200/70">
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 mb-1.5 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        E-Commerce Product Showcase &amp; Checkout
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Direct ad traffic into interactive product catalog collections with 1-tap cart creation and payment links.
                      </p>
                    </div>

                    <div className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200/70">
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 mb-1.5 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        Seamless Sales Team Routing
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Hand off high-intent ad conversations to live reps inside the Shared Team Inbox with original campaign attribution tags.
                      </p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* ──── SUB-COMPONENTS ──── */}
        <CtwaFeatures features={features} primaryColor={primaryColor} />

        <CtwaStructure structure={structure} primaryColor={primaryColor} />

        <CtwaWizard stepsLaunch={stepsLaunch} primaryColor={primaryColor} />

        <RelatedPages slug="ctwa" />

        <CtwaFAQs faqs={faqs} primaryColor={primaryColor} />
      </div>
    </ProductLayout>
  );
}
