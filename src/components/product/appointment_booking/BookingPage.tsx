"use client";

import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { useAppSelector } from "@/src/redux/hooks";
import { getResolvedImageUrl } from "@/src/utils/image";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

import {
  architectureSteps,
  bookingFaqItems,
  bookingSteps,
  usecaseExamples,
} from "@/src/data/product";
import { Button } from "@/src/elements/ui/button";
import { BookingPageProps } from "@/src/types/product";
import BookingCapabilities from "./components/BookingCapabilities";
import BookingFAQs from "./components/BookingFAQs";
import BookingJourney from "./components/BookingJourney";
import BookingUsecases from "./components/BookingUsecases";
import RelatedPages from "@/src/components/seo/RelatedPages";

export default function BookingPage({ pageData }: BookingPageProps) {
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const page = pageData?.data;
  const isPageValid = page && page.status && page.dynamic_content;
  const dc = isPageValid ? page.dynamic_content : {};

  const primaryColor = "#059669";

  const hero = {
    badge: dc.hero?.badge || "Automated WhatsApp Booking",
    title:
      !dc.hero?.title || dc.hero?.title?.toLowerCase().includes("automate appointments")
        ? "WhatsApp Appointment Booking & Automated Scheduling"
        : dc.hero.title,
    subtitle:
      dc.hero?.subtitle ||
      "Let clients pick dates, select practitioners, and book appointments inside WhatsApp without loading websites. Automatically sync calendars, dispatch notifications, and trigger no-show reminders.",
    button_text: dc.hero?.button_text || "Start Booking Free",
    button_url: dc.hero?.button_url || ROUTES.SignUp,
    bullet_points: Array.isArray(dc.hero?.bullet_points)
      ? dc.hero.bullet_points
      : [
          "Google & Outlook Sync",
          "Interactive in-chat calendar",
          "80% lower no-show rates",
        ],
    image: dc.hero?.image || dc.hero?.side_image || null,
  };

  const bookingJourney = {
    badge: dc.booking_journey?.badge || "SCHEDULING ENGINE",
    title: dc.booking_journey?.title || "The In-Chat Booking Journey",
    description:
      dc.booking_journey?.description ||
      "Provide a complete self-service scheduling journey directly within WhatsApp conversations.",
    steps: Array.isArray(dc.booking_journey?.steps)
      ? dc.booking_journey.steps
      : bookingSteps,
  };

  const usecases = {
    badge: dc.usecases?.badge || "USE CASES",
    title: dc.usecases?.title || "Real-Time Scheduling Automation Examples",
    examples: Array.isArray(dc.usecases?.examples)
      ? dc.usecases.examples
      : usecaseExamples,
  };

  const architecture = {
    title:
      dc.architecture?.title || "Robust Appointment Scheduling Architecture",
    description: dc.architecture?.description || "Engine Features",
    steps: Array.isArray(dc.architecture?.steps)
      ? dc.architecture.steps
      : architectureSteps,
  };

  const faqs = {
    badge: dc.faqs?.badge || "FAQs",
    title: dc.faqs?.title || "Questions about Scheduling?",
    items: Array.isArray(dc.faqs?.items) ? dc.faqs.items : bookingFaqItems,
  };

  const counters = [
    { value: "80%", label: "Lower No-Shows", desc: "Automated WhatsApp reminders" },
    { value: "1-Click", label: "In-Chat Booking", desc: "Native calendar flows inside chat" },
    { value: "100%", label: "Calendar Sync", desc: "Instant Google & Outlook 2-way sync" },
    { value: "0", label: "App Downloads", desc: "Zero friction for clients & patients" },
  ];

  return (
    <ProductLayout>
      <div className="relative overflow-x-hidden bg-white text-slate-800 font-sans text-left select-none">
        
        {/* ──── HERO SECTION ──── */}
        <section className="relative pt-0 sm:pt-2 lg:pt-3 pb-16 sm:pb-20 overflow-hidden">
          {/* Subtle Ambient Background */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-emerald-50/60 via-transparent to-transparent pointer-events-none -z-10" />
          <div className="absolute top-10 left-1/4 w-72 h-72 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute top-20 right-1/4 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl pointer-events-none -z-10" />

          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              
              {/* Left Column: Hero Content */}
              <div className="lg:col-span-6 flex flex-col items-start text-left z-10">
                <ScrollReveal variant="fade-up" duration={700}>
                  {/* Badge */}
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

                  {/* Headline */}
                  <h1 className="text-3xl sm:text-4xl lg:text-[44px] xl:text-[50px] font-black text-slate-950 tracking-tight leading-[1.08] mb-4">
                    {hero.title}
                  </h1>

                  {/* Subtitle */}
                  <p className="text-base sm:text-lg font-normal text-slate-600 leading-relaxed mb-8 max-w-xl">
                    {hero.subtitle}
                  </p>

                  {/* Dual Rounded CTAs */}
                  <div className="flex flex-wrap items-center gap-3.5 mb-8 w-full sm:w-auto">
                    <Button
                      onClick={() =>
                        router.push(
                          isAuthenticated ? ROUTES.Dashboard : hero.button_url,
                        )
                      }
                      className="rounded-full text-white font-bold text-sm sm:text-base px-7 py-3.5 h-12 shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.02] active:scale-95 border-none flex items-center justify-center gap-2 cursor-pointer"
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
                        const el = document.getElementById("booking-details");
                        if (el) el.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-900 font-bold text-sm sm:text-base px-6 py-3.5 h-12 transition-all hover:scale-[1.02] border border-slate-200/80 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Calendar size={16} className="text-emerald-700" />
                      <span>See Booking Flow</span>
                    </Button>
                  </div>

                  {/* Checkmark Feature Pills */}
                  {hero.bullet_points.length > 0 && (
                    <div className="flex flex-wrap gap-2.5 pt-2 border-t border-slate-100">
                      {hero.bullet_points.map((bullet: string, idx: number) => (
                        <div
                          key={idx}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200/70 shadow-2xs"
                        >
                          <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                          <span>{bullet}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollReveal>
              </div>

              {/* Right Column: Hero Showcase Visual Card */}
              <div className="lg:col-span-6 flex items-center justify-center">
                <ScrollReveal
                  variant="scale-up"
                  duration={800}
                  delay={150}
                  className="w-full flex justify-center"
                >
                  <div className="relative w-full max-w-[560px] rounded-3xl p-4 sm:p-6 lg:p-7 bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] border border-emerald-500/30 shadow-2xl shadow-emerald-950/25 overflow-hidden group">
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
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-400/25 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-400/20 rounded-full blur-3xl pointer-events-none" />

                    {/* Top Floating Glass Pills */}
                    <div className="relative z-10 flex items-center justify-between gap-2 mb-4">
                      <div className="inline-flex items-center gap-2 bg-slate-900/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15 text-white text-xs font-bold shadow-lg">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span>Live WhatsApp Flow</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 text-white text-xs font-bold shadow-lg">
                        <Calendar className="w-3.5 h-3.5 text-emerald-300" />
                        <span>2-Way Calendar Sync</span>
                      </div>
                    </div>

                    {/* Inner Mockup Container */}
                    <div className="relative z-10 w-full rounded-2xl overflow-hidden bg-white shadow-2xl border border-white/20 p-2 sm:p-2.5">
                      <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center">
                        <Image
                          src={getResolvedImageUrl(hero.image)}
                          alt={hero.title || "Appointment booking preview"}
                          fill
                          priority
                          unoptimized
                          className="object-contain rounded-xl group-hover:scale-[1.02] transition-transform duration-500"
                        />
                      </div>
                    </div>

                    {/* Bottom Status Pill */}
                    <div className="relative z-10 mt-4 flex items-center justify-between text-white/90 text-xs font-semibold px-2">
                      <span className="flex items-center gap-1.5 text-emerald-200">
                        <ShieldCheck size={14} className="text-emerald-300" />
                        Automated Slot Booking & Reminders
                      </span>
                      <span className="text-white/60 font-mono text-[11px]">
                        Google • Outlook • Apple
                      </span>
                    </div>
                  </div>
                </ScrollReveal>
              </div>

            </div>
          </div>
        </section>

        {/* ──── PERFORMANCE COUNTERS STRIP (Dark #0B1120) ──── */}
        <section className="bg-[#0B1120] text-white py-12 border-y border-slate-800 relative overflow-hidden">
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

        {/* ──── SUB-COMPONENTS ──── */}
        <BookingJourney
          bookingJourney={bookingJourney}
          primaryColor={primaryColor}
        />

        <BookingUsecases usecases={usecases} primaryColor={primaryColor} />

        <BookingCapabilities
          architecture={architecture}
          primaryColor={primaryColor}
        />

        <RelatedPages slug="appointment_booking" />

        <BookingFAQs faqs={faqs} primaryColor={primaryColor} />
      </div>
    </ProductLayout>
  );
}
