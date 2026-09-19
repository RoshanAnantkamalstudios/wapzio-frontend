"use client";

import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { useAppSelector } from "@/src/redux/hooks";
import { getResolvedImageUrl } from "@/src/utils/image";
import { Check, Instagram, Zap, ArrowRight, Sparkles, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { instagramFeatures, instagramFaqItems } from "@/src/data/ChannelConnectionInfo";
import { InstagramPageProps } from "@/src/types/channel";
import InstagramFeatures from "./components/InstagramFeatures";
import InstagramPlayground from "./components/InstagramPlayground";
import InstagramSalesCTA from "./components/InstagramSalesCTA";
import InstagramSteps from "./components/InstagramSteps";
import RelatedPages from "@/src/components/seo/RelatedPages";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import ChannelFAQs from "../common/ChannelFAQs";

const InstagramPage = ({ pageData }: InstagramPageProps) => {
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const igGradient =
    "linear-gradient(135deg, oklch(0.86 0.14 85) 0%, oklch(0.74 0.16 45) 25%, oklch(0.66 0.2 5) 55%, oklch(0.58 0.19 310) 85%, oklch(0.58 0.17 265) 100%)";

  const page = pageData?.data;
  const isPageValid = page && page.status && page.dynamic_content;
  const content = isPageValid ? page.dynamic_content : {};

  const hero = {
    badge:
      content.hero_section?.badge !== undefined
        ? content.hero_section.badge
        : "Official Instagram Connection",
    title:
      !content.hero_section?.title || content.hero_section?.title?.toLowerCase().includes("turn instagram comments")
        ? "Instagram Automation Platform for Growth & Sales"
        : content.hero_section.title,
    subtitle:
      content.hero_section?.subtitle || (
        <>
          Send automated discount codes, product catalogs, and instant DM replies the second customers comment on your posts or reels. Seamlessly manage chats alongside the{" "}
          <Link href="/channel/whatsapp" className="text-pink-600 font-semibold underline underline-offset-2 decoration-pink-400/30 hover:decoration-pink-600 transition-colors">
            WhatsApp Business API
          </Link>
          .
        </>
      ),
    button_text: content.hero_section?.button_text || "Connect Your Account",
    button_url: content.hero_section?.button_url || ROUTES.SignUp,
    button_2_text: content.hero_section?.button_2_text || "View Pricing",
    button2_url: content.hero_section?.button2_url || ROUTES.BillingPlans,
    bullets: Array.isArray(content.hero_section?.bullets)
      ? content.hero_section.bullets
      : [
          "Safe Official Connection",
          "Auto-like comments",
          "Sets up in 5 minutes",
        ],
    side_image:
      content.hero_section?.side_image ||
      content.hero_section?.side_gif ||
      null,
  };

  const commentSection = content.comment_section || {};

  const featuresSection = {
    badge:
      content.features?.badge !== undefined
        ? content.features.badge
        : "Features",
    title:
      content.features?.title || "Grow Your Brand on Instagram Automatically",
    subtitle:
      content.features?.subtitle ||
      "Here is everything you can set up to manage your customer conversations and ads in one place.",
    features: Array.isArray(content.features?.features)
      ? content.features.features
      : instagramFeatures,
  };

  const stepsSection = content.steps || {};

  const faqs = {
    badge: content.faqs?.badge || "FAQs",
    title:
      content.faqs?.title || "Frequently Asked Questions about Instagram",
    subtitle:
      content.faqs?.subtitle ||
      "Everything you need to know about Instagram DM automation, comment auto-replies, story triggers, and safe Meta integration.",
    items: Array.isArray(content.faqs?.items) && content.faqs.items.length > 0
      ? content.faqs.items
      : instagramFaqItems,
  };

  const sales = content.sales_section || {};

  return (
    <div className="relative overflow-x-clip bg-white text-slate-800 select-none">
      
      {/* ════════════════ HERO SECTION ════════════════ */}
      <section className="relative pt-6 sm:pt-10 pb-12 sm:pb-16 overflow-hidden bg-white">
        
        {/* Soft Ambient Radial Glow Behind Mockup */}
        <div className="absolute top-1/4 right-5 w-[450px] h-[450px] bg-pink-400/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-[350px] h-[350px] bg-amber-400/10 rounded-full blur-[90px] pointer-events-none" />

        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* ════════════════ LEFT COLUMN: TYPOGRAPHY & CONVERSION ACTIONS ════════════════ */}
            <div className="lg:col-span-6 flex flex-col justify-center text-left items-start">
              <ScrollReveal variant="fade-up" duration={800}>
                
                {/* Announcement Badge Pill */}
                {hero.badge && (
                  <div className="mb-5 flex justify-start">
                    <div
                      className="inline-flex items-center gap-2 px-4 py-1.5 text-white rounded-full uppercase tracking-wider text-xs font-bold shadow-md shadow-pink-500/20"
                      style={{
                        background:
                          "linear-gradient(135deg, #F56040 0%, #E1306C 50%, #833AB4 100%)",
                      }}
                    >
                      <Instagram size={14} className="text-white" />
                      <span>{hero.badge}</span>
                    </div>
                  </div>
                )}

                {/* Headline with Instagram Gradient Highlight */}
                <h1 className="text-3xl sm:text-4xl lg:text-[44px] xl:text-[50px] font-black text-slate-950 leading-[1.08] tracking-tight mb-5">
                  {hero.title ? (
                    hero.title.includes("Instagram") ? (
                      <>
                        {hero.title.split("Instagram")[0]}
                        <span className="bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F56040] bg-clip-text text-transparent font-black">
                          Instagram
                        </span>
                        {hero.title.split("Instagram")[1]}
                      </>
                    ) : (
                      hero.title
                    )
                  ) : (
                    "Turn Instagram Comments into Direct DM Sales"
                  )}
                </h1>

                {/* Subtitle Description */}
                <p className="text-base sm:text-lg text-slate-600 font-normal leading-relaxed mb-8 max-w-xl">
                  {hero.subtitle}
                </p>

                {/* CTA Buttons Row */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-6 w-full sm:w-auto">
                  <Button
                    onClick={() =>
                      router.push(
                        isAuthenticated ? ROUTES.Dashboard : hero.button_url,
                      )
                    }
                    className="rounded-xl text-white font-bold text-base px-8 py-3.5 h-12 shadow-xl shadow-pink-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] border-none flex items-center justify-center gap-2 cursor-pointer"
                    style={{
                      background:
                        "linear-gradient(135deg, #F56040 0%, #E1306C 50%, #833AB4 100%)",
                    }}
                  >
                    <Zap
                      size={18}
                      strokeWidth={2.5}
                      className="text-white fill-white"
                    />
                    <span>{hero.button_text}</span>
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => router.push(hero.button2_url || ROUTES.BillingPlans)}
                    className="rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-900 font-bold text-base px-6 py-3.5 h-12 shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer group"
                  >
                    <span>{hero.button_2_text}</span>
                    <ArrowRight size={15} className="text-slate-500 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all" />
                  </Button>
                </div>

                {/* Feature Bullets */}
                {hero.bullets.length > 0 && (
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm font-semibold text-slate-600">
                    {hero.bullets.map((bullet: string, idx: number) => (
                      <span key={idx} className="flex items-center gap-1.5">
                        <Check size={14} strokeWidth={3} className="text-pink-600" />
                        <span>{bullet}</span>
                      </span>
                    ))}
                  </div>
                )}
              </ScrollReveal>
            </div>

            {/* ════════════════ RIGHT COLUMN: SIGNATURE INSTAGRAM SHOWCASE CARD ════════════════ */}
            <div className="lg:col-span-6 w-full flex justify-center lg:justify-end">
              <ScrollReveal variant="scale-up" duration={850} delay={150} className="w-full flex justify-center lg:justify-end">
                <div
                  className="relative w-full max-w-[550px] xl:max-w-[580px] rounded-[28px] sm:rounded-[36px] p-4 sm:p-6 lg:p-7 overflow-hidden shadow-2xl shadow-rose-950/25 border border-pink-400/30 ring-1 ring-white/20 flex flex-col justify-between text-white select-none group"
                  style={{
                    background:
                      "linear-gradient(135deg, #4c1d95 0%, #831843 30%, #be123c 60%, #ea580c 100%)",
                  }}
                >
                  
                  {/* Background Coordinate Grid Overlay */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />

                  {/* Background Ambient Radial Glow */}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/25 rounded-full blur-2xl pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-60 h-60 bg-pink-500/25 rounded-full blur-xl pointer-events-none" />

                  {/* Top Floating Partner Badge & Instagram Starburst */}
                  <div className="relative z-10 flex items-center justify-between w-full mb-4">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/70 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold shadow-md">
                      <span className="w-2 h-2 rounded-full bg-pink-400 animate-pulse" />
                      <span>Official Meta Tech Partner</span>
                    </div>

                    <div className="relative flex items-center gap-1.5">
                      <svg
                        viewBox="0 0 100 100"
                        className="w-7 h-7 text-pink-300 filter drop-shadow-md hover:rotate-45 transition-transform duration-700"
                        fill="currentColor"
                      >
                        <g transform="translate(50,50)">
                          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                            <rect
                              key={i}
                              x="-5.5"
                              y="-38"
                              width="11"
                              height="30"
                              rx="5.5"
                              transform={`rotate(${angle})`}
                            />
                          ))}
                        </g>
                      </svg>
                    </div>
                  </div>

                  {/* Mockup Showcase Canvas */}
                  <div className="relative z-10 w-full rounded-2xl overflow-hidden shadow-xl border border-white/20 bg-white/95 backdrop-blur-sm p-1.5 flex items-center justify-center group-hover:scale-[1.01] transition-transform duration-500">
                    <Image
                      src={getResolvedImageUrl(hero.side_image)}
                      alt="Instagram Features"
                      width={1000}
                      height={900}
                      unoptimized
                      className="w-full h-auto max-h-[470px] sm:max-h-[510px] lg:max-h-[530px] object-contain rounded-xl"
                    />
                  </div>

                </div>
              </ScrollReveal>
            </div>

          </div>
        </div>
      </section>

      <InstagramPlayground commentSection={commentSection} />

      <InstagramFeatures
        featuresSection={featuresSection}
        getResolvedImageUrl={getResolvedImageUrl}
        igGradient={igGradient}
      />

      <InstagramSteps stepsSection={stepsSection} />

      <ChannelFAQs
        faqs={faqs}
        primaryColor="#E1306C"
        badgeGradient="linear-gradient(135deg, #E1306C 0%, #FD1D1D 50%, #F56040 100%)"
      />

      <RelatedPages slug="instagram" />

      <InstagramSalesCTA
        sales={sales}
        isAuthenticated={isAuthenticated}
        router={router}
      />
    </div>
  );
};

export default InstagramPage;
