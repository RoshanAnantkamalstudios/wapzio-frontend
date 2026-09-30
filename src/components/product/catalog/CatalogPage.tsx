"use client";

import React from "react";
import { useRouter } from "next/navigation";
import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "@/src/redux/hooks";
import { ArrowRight, Check, Sparkles, Zap } from "lucide-react";
import Image from "next/image";
import { getResolvedImageUrl } from "@/src/utils/image";

import CatalogPlayground from "./components/CatalogPlayground";
import CatalogUseCases from "./components/CatalogUseCases";
import CatalogCapabilities from "./components/CatalogCapabilities";
import CatalogFAQs from "./components/CatalogFAQs";
import { Button } from "@/src/elements/ui/button";
import { CatalogPageProps } from "@/src/types/product";
import {
  cataloguesCapabilitiesFeatures,
  cataloguesFaqItems,
} from "@/src/data/product";
import RelatedPages from "@/src/components/seo/RelatedPages";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

export default function CatalogPage({ pageData }: CatalogPageProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const page = pageData?.data;
  const isPageValid = page && page.status && page.dynamic_content;
  const dc = isPageValid ? page.dynamic_content : {};

  const hero = {
    badge: dc.hero?.badge || "WhatsApp Commerce",
    title:
      !dc.hero?.title || dc.hero?.title?.toLowerCase().includes("direct storefront")
        ? "WhatsApp Product Catalog for Seamless In-Chat Commerce"
        : dc.hero.title,
    subtitle:
      dc.hero?.subtitle ||
      "Showcase digital menus, synced stock categories, and details directly to clients inside DMs. Allow shoppers to browse, compile carts, and request automated secure billing links in 1-click.",
    button_text: dc.hero?.button_text || "Start Selling Now",
    button_url: dc.hero?.button_url || ROUTES.SignUp,
    button_2_text: dc.hero?.button_2_text || "Try Catalog Simulator",
    button_2_url: ROUTES.BillingPlans,
    bullets: Array.isArray(dc.hero?.bullets)
      ? dc.hero.bullets
      : [
          "Auto-sync inventories",
          "Native Checkout Flow",
          "Stripe & Razorpay ready",
        ],
    image: dc.hero?.image || dc.hero?.side_image || null,
  };

  const counters = [
    { count: "3x", title: "Higher Checkout Rate", desc: "Instant conversational cart ordering" },
    { count: "1-Click", title: "Native WhatsApp Cart", desc: "Browse items & checkout inside DMs" },
    { count: "100%", title: "Automated Order Sync", desc: "Shopify, WooCommerce & CRM updates" },
    { count: "0%", title: "Platform Transaction Fees", desc: "Direct Stripe & Razorpay settlement" },
  ];

  const sandbox = dc.live_demo ||
    dc.sandbox || {
      badge: "LIVE DEMO",
      title: "Interact with the Catalog & Checkout Sandbox",
      description:
        "Connect your Meta catalogs or build dynamic menu items. Allow shoppers to compile carts, browse listings, and checkout directly.",
      image: dc.live_demo?.image || dc.live_demo?.side_image || null,
    };

  const useCases = {
    badge: dc.use_cases?.badge || "USE CASES",
    title: dc.use_cases?.title || "Real-Time Catalog Integration Examples",
    description:
      dc.use_cases?.description ||
      "See how top industries utilize synced digital catalogs on WhatsApp to convert conversations into sales instantly.",
    tabs: Array.isArray(dc.use_cases?.tabs)
      ? dc.use_cases.tabs
      : [
          {
            heading: "01. E-Commerce Checkout",
            title: "Instantly Sync Inventory & Checkout with Shopify",
            description:
              "Retailers link their shop databases to automatically reflect pricing adjustments, inventory levels, and details on WhatsApp catalog profiles.",
            bullets: [
              "Customers browse collections inside their chat bubble.",
              "Items added to cart compile into a native order summary format.",
              "Checkout web link triggers on order placement for payment gateway integration.",
            ],
          },
          {
            heading: "02. Restaurant Digital Ordering",
            title: "Interactive Menu Ordering for Food Delivery",
            description:
              "Restaurants and bakeries list categorized menus (Appetizers, Mains, Drinks) with descriptions. Customers select sizes, spice levels, or customizations before adding dishes.",
            bullets: [
              "Scan table QR codes to immediately pull up the WhatsApp menu.",
              "Bot asks: 'Add spice customization?' list selection prompt.",
              "Dispatches kitchen ticket directly to thermal printers on checkout.",
            ],
          },
          {
            heading: "03. Professional Service Bookings",
            title: "Digital Service Catalogues for Consultants",
            description:
              "Agencies, therapists, or business coaches showcase packages (1 Hour Consultation, Monthly Design Retainer, SEO Audit) directly on the dashboard.",
            bullets: [
              "Allows prospects to pick service packages without external scheduling links.",
              "Integrates with CRM custom fields to trigger specific support routines.",
              "Auto-routes tickets to dedicated account specialists upon checkout.",
            ],
          },
        ],
  };

  const capabilities = {
    badge: dc.capabilities?.badge || "Catalog Capabilities",
    title:
      dc.capabilities?.title || "Everything You Need to Power Mobile Commerce",
    features: Array.isArray(dc.capabilities?.features)
      ? dc.capabilities.features
      : cataloguesCapabilitiesFeatures,
  };

  const faqs = {
    badge: dc.faqs?.badge || "FAQs",
    title: dc.faqs?.title || "Questions about Catalog Integrations?",
    items: Array.isArray(dc.faqs?.items) ? dc.faqs.items : cataloguesFaqItems,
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
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
              
              {/* ──── LEFT COLUMN: HERO CONTENT ──── */}
              <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
                <ScrollReveal variant="fade-up" duration={800}>
                  
                  {/* Badge */}
                  {hero.badge && (
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/80 shadow-2xs hover:bg-emerald-100/60 transition-colors mb-5 cursor-default group">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                        {hero.badge}
                      </span>
                    </div>
                  )}

                  {/* Title */}
                  <h1 className="text-3xl sm:text-4xl lg:text-[44px] xl:text-[48px] font-black text-slate-950 tracking-tight leading-[1.12] mb-4">
                    {hero.title.includes("Direct Storefront") ? (
                      <>
                        {hero.title.split("Direct Storefront")[0]}
                        <span className="bg-gradient-to-r from-[#059669] via-[#10B981] to-[#047857] bg-clip-text text-transparent">
                          Direct Storefront
                        </span>
                        {hero.title.split("Direct Storefront")[1]}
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
                      className="rounded-full bg-primary hover:bg-primary/90 text-white font-bold text-base px-8 py-3.5 h-12 shadow-xl shadow-emerald-950/20 transition-all hover:scale-[1.02] active:scale-[0.98] border-none flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                    >
                      <Zap size={18} className="fill-white" />
                      <span>{hero.button_text}</span>
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => router.push(hero.button_2_url)}
                      className="rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-900 font-bold text-base px-6 py-3.5 h-12 shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer group w-full sm:w-auto"
                    >
                      <span>{hero.button_2_text}</span>
                      <ArrowRight size={15} className="text-slate-500 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all" />
                    </Button>
                  </div>

                  {/* Feature Bullet Points */}
                  {hero.bullets.length > 0 && (
                    <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 text-xs sm:text-sm font-semibold text-slate-700">
                      {hero.bullets.map((b: string, i: number) => (
                        <div key={i} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50/60 border border-emerald-100 shadow-2xs">
                          <div className="w-4 h-4 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                            <Check size={11} strokeWidth={3.5} className="text-[#059669]" />
                          </div>
                          <span className="text-slate-700 font-semibold">{b}</span>
                        </div>
                      ))}
                    </div>
                  )}

                </ScrollReveal>
              </div>

              {/* ──── RIGHT COLUMN: HERO VISUAL WITH DARK SHOWCASE BACKGROUND ──── */}
              <div className="lg:col-span-6 w-full flex justify-center lg:justify-end">
                <ScrollReveal variant="scale-up" duration={850} delay={150} className="w-full flex justify-center lg:justify-end">
                  <div className="relative w-full max-w-[580px] xl:max-w-[640px] rounded-[32px] sm:rounded-[40px] bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] p-5 sm:p-7 border border-emerald-500/30 shadow-2xl shadow-emerald-950/25 overflow-hidden flex flex-col items-center justify-center group">
                    
                    {/* Background Coordinate Grid Pattern */}
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0f_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0f_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

                    {/* Ambient Radial Blur Glows */}
                    <div className="absolute -top-12 -right-12 w-80 h-80 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute -bottom-12 -left-12 w-72 h-72 bg-teal-400/20 rounded-full blur-3xl pointer-events-none group-hover:scale-110 transition-transform duration-700" />

                    {/* Top Header Floating Status Pill */}
                    <div className="relative z-10 w-full flex items-center justify-between mb-4 px-1">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/35 border border-white/20 shadow-sm backdrop-blur-md text-[11px] sm:text-xs font-bold text-white">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400" />
                        <span>Live WhatsApp Storefront</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200 bg-black/35 px-3 py-1.5 rounded-full border border-white/15 backdrop-blur-md shadow-sm">
                        <span>Shopify &amp; Stripe Synced</span>
                      </div>
                    </div>

                    {/* Main Image Mockup */}
                    <div className="relative z-10 w-full flex items-center justify-center">
                      <Image
                        src={getResolvedImageUrl(hero.image)}
                        alt="WhatsApp Digital Storefront & Catalog Preview"
                        width={1200}
                        height={900}
                        priority
                        unoptimized
                        className="w-full h-auto object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    </div>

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

        <CatalogPlayground sandbox={sandbox} primaryColor="#059669" />

        <CatalogUseCases useCases={useCases} primaryColor="#059669" />

        <CatalogCapabilities
          capabilities={capabilities}
          primaryColor="#059669"
        />

        <RelatedPages slug="catalog" />

        <CatalogFAQs faqs={faqs} primaryColor="#059669" />
      </div>
    </ProductLayout>
  );
}
