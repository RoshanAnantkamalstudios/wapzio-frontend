"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import {
  Cake,
  Wrench,
  HeartPulse,
  Dumbbell,
  ShieldAlert,
  Utensils,
  Sparkles,
  Plane,
  Calculator,
  Calendar,
  CreditCard,
  Truck,
  RotateCcw,
  Check,
  ArrowRight,
  Clock,
  ShieldCheck,
  TrendingUp,
  MessageCircle,
  Users,
  Star,
  MapPin,
  Zap,
  ShoppingBag,
  Smile,
  Paperclip,
  Camera,
  Mic,
  CheckCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { IndustryData } from "@/src/data/industries";
import WhatsAppPhoneSimulator from "@/src/components/industry/WhatsAppPhoneSimulator";
import { INDUSTRY_PHONE_FLOWS } from "@/src/data/industryPhoneFlows";

// Icon mapping helper
const getIndustryIcon = (iconName: string, className = "w-6 h-6") => {
  switch (iconName) {
    case "Cake":
      return <Cake className={className} />;
    case "Wrench":
      return <Wrench className={className} />;
    case "HeartPulse":
      return <HeartPulse className={className} />;
    case "Dumbbell":
      return <Dumbbell className={className} />;
    case "ShieldAlert":
      return <ShieldAlert className={className} />;
    case "Utensils":
      return <Utensils className={className} />;
    case "Plane":
      return <Plane className={className} />;
    case "Calculator":
      return <Calculator className={className} />;
    case "Calendar":
      return <Calendar className={className} />;
    case "CreditCard":
      return <CreditCard className={className} />;
    case "Truck":
      return <Truck className={className} />;
    case "RotateCcw":
      return <RotateCcw className={className} />;
    case "Clock":
      return <Clock className={className} />;
    case "ShieldCheck":
      return <ShieldCheck className={className} />;
    case "TrendingUp":
      return <TrendingUp className={className} />;
    case "MessageCircle":
      return <MessageCircle className={className} />;
    case "Users":
      return <Users className={className} />;
    case "Star":
      return <Star className={className} />;
    case "MapPin":
      return <MapPin className={className} />;
    case "Zap":
      return <Zap className={className} />;
    case "ShoppingBag":
      return <ShoppingBag className={className} />;
    case "Sparkles":
    default:
      return <Sparkles className={className} />;
  }
};

// Subtle Industry Color Accents (Matching Header Dropdown Icons)
interface IndustryAccentTheme {
  badge: string;
  badgeDot: string;
  iconBg: string;
  cardHover: string;
}

const INDUSTRY_ACCENTS: Record<string, IndustryAccentTheme> = {
  "bakers-cake-shops": {
    badge: "bg-pink-50 text-pink-700 border-pink-200/90",
    badgeDot: "bg-pink-500",
    iconBg: "bg-pink-50 text-pink-600 border border-pink-100 group-hover:bg-pink-600 group-hover:text-white",
    cardHover: "hover:border-pink-300/80",
  },
  "car-garages-mechanics": {
    badge: "bg-blue-50 text-blue-700 border-blue-200/90",
    badgeDot: "bg-blue-500",
    iconBg: "bg-blue-50 text-blue-600 border border-blue-100 group-hover:bg-blue-600 group-hover:text-white",
    cardHover: "hover:border-blue-300/80",
  },
  "doctors-health-clinics": {
    badge: "bg-rose-50 text-rose-700 border-rose-200/90",
    badgeDot: "bg-rose-500",
    iconBg: "bg-rose-50 text-rose-600 border border-rose-100 group-hover:bg-rose-600 group-hover:text-white",
    cardHover: "hover:border-rose-300/80",
  },
  "gym-fitness-centres": {
    badge: "bg-orange-50 text-orange-700 border-orange-200/90",
    badgeDot: "bg-orange-500",
    iconBg: "bg-orange-50 text-orange-600 border border-orange-100 group-hover:bg-orange-600 group-hover:text-white",
    cardHover: "hover:border-orange-300/80",
  },
  "handyman-services": {
    badge: "bg-amber-50 text-amber-700 border-amber-200/90",
    badgeDot: "bg-amber-500",
    iconBg: "bg-amber-50 text-amber-600 border border-amber-100 group-hover:bg-amber-600 group-hover:text-white",
    cardHover: "hover:border-amber-300/80",
  },
  "pest-control-businesses": {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/90",
    badgeDot: "bg-emerald-500",
    iconBg: "bg-emerald-50 text-emerald-600 border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white",
    cardHover: "hover:border-emerald-300/80",
  },
  "restaurant-bars": {
    badge: "bg-red-50 text-red-700 border-red-200/90",
    badgeDot: "bg-red-500",
    iconBg: "bg-red-50 text-red-600 border border-red-100 group-hover:bg-red-600 group-hover:text-white",
    cardHover: "hover:border-red-300/80",
  },
  "salon-owners": {
    badge: "bg-purple-50 text-purple-700 border-purple-200/90",
    badgeDot: "bg-purple-500",
    iconBg: "bg-purple-50 text-purple-600 border border-purple-100 group-hover:bg-purple-600 group-hover:text-white",
    cardHover: "hover:border-purple-300/80",
  },
  "tours-and-travels": {
    badge: "bg-sky-50 text-sky-700 border-sky-200/90",
    badgeDot: "bg-sky-500",
    iconBg: "bg-sky-50 text-sky-600 border border-sky-100 group-hover:bg-sky-600 group-hover:text-white",
    cardHover: "hover:border-sky-300/80",
  },
  "yoga-wellness": {
    badge: "bg-teal-50 text-teal-700 border-teal-200/90",
    badgeDot: "bg-teal-500",
    iconBg: "bg-teal-50 text-teal-600 border border-teal-100 group-hover:bg-teal-600 group-hover:text-white",
    cardHover: "hover:border-teal-300/80",
  },
};

const DEFAULT_ACCENT: IndustryAccentTheme = INDUSTRY_ACCENTS["yoga-wellness"];

export default function IndustryTemplatePage({ data }: { data: IndustryData }) {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [activeScenario, setActiveScenario] = useState<"order" | "catalog" | "track">("order");
  const [isTypingScenario, setIsTypingScenario] = useState<boolean>(false);
  const [sandboxTime, setSandboxTime] = useState<string>("11:00");
  const [simulatedMessages, setSimulatedMessages] = useState<
    Array<{ sender: "user" | "bot"; text: string; time: string; card?: string }>
  >([]);

  const accent = INDUSTRY_ACCENTS[data.slug] || DEFAULT_ACCENT;

  const toggleFaq = (index: number) => {
    setActiveFaq((prev) => (prev === index ? null : index));
  };

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const h12 = hours % 12 || 12;
      setSandboxTime(`${h12}:${minutes}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const getNowFormattedTime = () => {
    const now = new Date();
    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const h12 = hours % 12 || 12;
    const ampm = hours >= 12 ? "pm" : "am";
    return `${h12}:${minutes} ${ampm}`;
  };

  const handleSimulate = (scenarioType: "order" | "catalog" | "track") => {
    setActiveScenario(scenarioType);
    setIsTypingScenario(true);
    const t = getNowFormattedTime();

    if (scenarioType === "order") {
      setSimulatedMessages([
        { sender: "user", text: `Hi! ${data.chatPreview.triggerKeyword}`, time: t },
      ]);
      setTimeout(() => {
        setIsTypingScenario(false);
        setSimulatedMessages([
          { sender: "user", text: `Hi! ${data.chatPreview.triggerKeyword}`, time: t },
          {
            sender: "bot",
            text: `👋 ${data.chatPreview.botGreeting}`,
            card: data.chatPreview.userSelection ? `👉 Selected: ${data.chatPreview.userSelection}` : undefined,
            time: t,
          },
          {
            sender: "user",
            text: data.chatPreview.userDetails || "Please confirm my slot and booking details.",
            time: t,
          },
          {
            sender: "bot",
            text: `✅ ${data.chatPreview.cardTitle}: ${data.chatPreview.cardDetails}`,
            card: `💳 ${data.chatPreview.cardAction} • Instant Confirmation`,
            time: t,
          },
          {
            sender: "bot",
            text: `${data.chatPreview.confirmation}`,
            time: t,
          },
        ]);
      }, 500);
    } else if (scenarioType === "catalog") {
      setSimulatedMessages([
        { sender: "user", text: "MENU / CATALOG", time: t },
      ]);
      setTimeout(() => {
        setIsTypingScenario(false);
        setSimulatedMessages([
          { sender: "user", text: "MENU / CATALOG", time: t },
          {
            sender: "bot",
            text: `✨ Here is our complete ${data.title} digital catalog! Browse popular packages:`,
            card: `${data.chatPreview.quickButtons.join(" • ")}`,
            time: t,
          },
          {
            sender: "bot",
            text: "💬 Reply with any item name or package to place an instant order with 0% fees.",
            time: t,
          },
        ]);
      }, 500);
    } else {
      setSimulatedMessages([
        { sender: "user", text: "TRACK MY ORDER", time: t },
      ]);
      setTimeout(() => {
        setIsTypingScenario(false);
        setSimulatedMessages([
          { sender: "user", text: "TRACK MY ORDER", time: t },
          {
            sender: "bot",
            text: `📍 Order Status: Active & Confirmed! Your booking with ${data.botName} is being prepared.`,
            card: "🚚 Live GPS Tracking Link: wapzio.me/track/live-status • ETA: On Schedule",
            time: t,
          },
        ]);
      }, 500);
    }
  };

  useEffect(() => {
    handleSimulate("order");
  }, [data]);

  return (
    <ProductLayout>
      {/* ══════════════════════════════════════════════════════════════════════════ */}
      {/* HERO SECTION */}
      {/* ══════════════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden pt-6 lg:pt-8 pb-16 lg:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            
            {/* Left Column: Copy */}
            <div className={`${data.heroImage ? "lg:col-span-6" : "lg:col-span-7"} space-y-5 text-center lg:text-left`}>
              {/* Refined Industry Badge Matching Header Dropdown */}
              <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs sm:text-sm font-bold shadow-xs ${accent.badge}`}>
                <span className={`w-2 h-2 rounded-full animate-pulse ${accent.badgeDot}`} />
                <span>{data.badge}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[2.75rem] xl:text-[3.25rem] font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                Automate {data.title}{" "}
                <span className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 bg-clip-text text-transparent">
                  10x Faster on WhatsApp.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
                {data.subtitle}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Button
                  onClick={() => router.push(ROUTES.SignUp)}
                  className="w-full sm:w-auto h-13 px-8 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-bold text-base shadow-xl shadow-emerald-600/30 hover:shadow-2xl hover:shadow-emerald-600/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                >
                  <span>Start Free 14-Day Trial</span>
                  <ArrowRight className="w-5 h-5" />
                </Button>

                <a
                  href="#interactive-demo"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-base transition-colors border border-slate-200"
                >
                  <MessageCircle className="w-5 h-5 text-emerald-600" />
                  <span>Try Live Chat Demo</span>
                </a>
              </div>

              <div className="pt-6 border-t border-slate-200/80 flex items-center justify-center lg:justify-start gap-6 text-xs text-slate-500 flex-wrap">
                <div className="flex items-center gap-1.5 font-medium">
                  <Check className="w-4 h-4 text-emerald-600" />
                  Official Meta Cloud API
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <Check className="w-4 h-4 text-emerald-600" />
                  0% Transaction Fees
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  <Check className="w-4 h-4 text-emerald-600" />
                  Setup in 10 Minutes
                </div>
              </div>
            </div>

            {/* Right Column: Hero Graphic or Interactive WhatsApp Smartphone Simulator */}
            <div className={`${data.heroImage ? "lg:col-span-6 lg:justify-end" : "lg:col-span-5"} flex justify-center`}>
              {data.heroImage ? (
                <div className="relative w-full max-w-[560px] lg:max-w-none flex justify-center items-center group">
                  {/* Ambient Glow */}
                  <div className="absolute -inset-4 bg-gradient-to-tr from-emerald-400/20 via-teal-300/15 to-blue-400/20 rounded-[40px] blur-3xl pointer-events-none group-hover:scale-105 transition-transform duration-700" />

                  <div className="relative z-10 w-full flex justify-center">
                    <Image
                      src={data.heroImage}
                      alt={`${data.title} - WhatsApp Business Automation`}
                      width={900}
                      height={650}
                      priority
                      unoptimized
                      className="w-full h-auto max-h-[460px] lg:max-h-[520px] object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.18)] select-none hover:scale-[1.02] transition-transform duration-500"
                    />
                  </div>
                </div>
              ) : (
                <div className="relative w-full max-w-[440px] rounded-[36px] bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] p-3.5 sm:p-4 shadow-2xl shadow-emerald-950/50 border border-emerald-400/30">
                  {/* Ambient glow */}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-300/20 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-400/20 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative z-10 flex items-center justify-between mb-3 px-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/20 text-white text-xs font-bold shadow-md">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Interactive {data.title} Bot</span>
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-200 bg-white/10 px-2.5 py-1 rounded-lg">
                      Meta Cloud API
                    </span>
                  </div>

                  {/* Smartphone Component */}
                  <div className="relative z-10 flex justify-center">
                    <WhatsAppPhoneSimulator
                      flow={INDUSTRY_PHONE_FLOWS[data.slug] || INDUSTRY_PHONE_FLOWS["bakers-cake-shops"]}
                    />
                  </div>

                  {/* Polished Bottom Status Bar */}
                  <div className="relative z-10 mt-3.5 pt-3 border-t border-white/10 flex items-center justify-between text-xs px-2">
                    <div className="flex items-center gap-2 font-medium text-emerald-100 text-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                      <span className="font-semibold text-white tracking-tight">Interactive List &amp; Bottom Sheet Flow</span>
                    </div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-950/60 text-emerald-200 border border-emerald-400/25 shadow-inner">
                      No app install required
                    </span>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════════ */}
      {/* STATS STRIP */}
      {/* ══════════════════════════════════════════════════════════════════════════ */}
      <section className="bg-slate-900 text-white py-12 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-slate-800">
            {data.stats.map((stat, idx) => (
              <div key={idx} className="pt-4 md:pt-0">
                <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-emerald-400 tracking-tight">
                  {stat.value}
                </div>
                <div className="text-sm font-bold text-white mt-1">{stat.label}</div>
                <div className="text-xs text-slate-400 mt-0.5">{stat.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════════ */}
      {/* CORE CAPABILITIES GRID */}
      {/* ══════════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <div className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${accent.badge}`}>
              Tailored For {data.title}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Powerful WhatsApp Capabilities Built for Your Operations
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              Replace manual calls and messy chat notes with automated workflows, instant payment links, and scheduled reminders.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.features.map((feature, idx) => (
              <div
                key={idx}
                className={`bg-white rounded-2xl p-7 border border-slate-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all group ${accent.cardHover}`}
              >
                {/* Industry Color Icon Pill from Header Dropdown */}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-colors ${accent.iconBg}`}>
                  {getIndustryIcon(feature.iconName)}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{feature.description}</p>
                <ul className="mt-4 space-y-2 text-xs text-slate-500 font-medium">
                  {feature.highlights.map((h, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════════ */}
      {/* 5-STEP ORDER JOURNEY */}
      {/* ══════════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <div className="text-xs font-bold uppercase tracking-widest text-emerald-600">The Seamless Customer Journey</div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">How It Flows on Autopilot</h2>
            <p className="text-slate-600">Move prospects from initial WhatsApp greeting to paid booking seamlessly.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {data.workflowSteps.map((step, idx) => (
              <div key={idx} className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-center flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-extrabold flex items-center justify-center text-sm mb-3 shadow-md shadow-emerald-600/30">
                  {step.step}
                </div>
                <h4 className="font-bold text-slate-900 text-sm mb-1">{step.title}</h4>
                <p className="text-xs text-slate-500 leading-snug">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════════ */}
      {/* INTERACTIVE DEMO SANDBOX */}
      {/* ══════════════════════════════════════════════════════════════════════════ */}
      <section id="interactive-demo" className="py-20 bg-slate-900 text-white relative overflow-hidden">
        {/* Glow ambient background */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            {/* Left Column: Interactive Scenario Cards */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Interactive {data.title} Demo</span>
              </div>
              
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Experience the WhatsApp Assistant in Real-Time
              </h2>
              
              <p className="text-slate-300 text-base leading-relaxed">
                Click any customer scenario below to simulate how Wapzio automates responses, handles interactive options, and confirms bookings instantly.
              </p>

              <div className="space-y-3.5 pt-1">
                {/* Scenario 1: Primary Service Booking */}
                <button
                  onClick={() => handleSimulate("order")}
                  className={`w-full p-4 rounded-2xl border transition-all duration-200 text-left flex items-center justify-between group cursor-pointer ${
                    activeScenario === "order"
                      ? "bg-emerald-950/60 border-emerald-500/80 shadow-lg shadow-emerald-950/60 ring-1 ring-emerald-500/40"
                      : "bg-slate-800/80 hover:bg-slate-800 border-slate-700/80 hover:border-emerald-500/40"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-lg text-emerald-300 shrink-0">
                      ⚡
                    </div>
                    <div>
                      <div className="text-white font-bold text-sm flex items-center gap-2">
                        <span>Instant Booking &amp; Enquiry</span>
                        {activeScenario === "order" && (
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="text-slate-400 text-xs mt-0.5">Automated 24/7 service booking &amp; enquiry flow</div>
                    </div>
                  </div>
                  <span className="text-emerald-400 text-xs font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform shrink-0 ml-2">
                    <span>Test Flow</span>
                    <span>&rarr;</span>
                  </span>
                </button>

                {/* Scenario 2: Catalog / Menu */}
                <button
                  onClick={() => handleSimulate("catalog")}
                  className={`w-full p-4 rounded-2xl border transition-all duration-200 text-left flex items-center justify-between group cursor-pointer ${
                    activeScenario === "catalog"
                      ? "bg-emerald-950/60 border-emerald-500/80 shadow-lg shadow-emerald-950/60 ring-1 ring-emerald-500/40"
                      : "bg-slate-800/80 hover:bg-slate-800 border-slate-700/80 hover:border-teal-500/40"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-lg text-teal-300 shrink-0">
                      📖
                    </div>
                    <div>
                      <div className="text-white font-bold text-sm flex items-center gap-2">
                        <span>Digital Catalog &amp; Pricing</span>
                        {activeScenario === "catalog" && (
                          <span className="text-[10px] bg-teal-500/20 text-teal-300 font-bold px-2 py-0.5 rounded-full border border-teal-500/30">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="text-slate-400 text-xs mt-0.5">Interactive digital service catalog &amp; packages</div>
                    </div>
                  </div>
                  <span className="text-teal-400 text-xs font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform shrink-0 ml-2">
                    <span>Test Flow</span>
                    <span>&rarr;</span>
                  </span>
                </button>

                {/* Scenario 3: Track Status */}
                <button
                  onClick={() => handleSimulate("track")}
                  className={`w-full p-4 rounded-2xl border transition-all duration-200 text-left flex items-center justify-between group cursor-pointer ${
                    activeScenario === "track"
                      ? "bg-emerald-950/60 border-emerald-500/80 shadow-lg shadow-emerald-950/60 ring-1 ring-emerald-500/40"
                      : "bg-slate-800/80 hover:bg-slate-800 border-slate-700/80 hover:border-cyan-500/40"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-lg text-cyan-300 shrink-0">
                      🚚
                    </div>
                    <div>
                      <div className="text-white font-bold text-sm flex items-center gap-2">
                        <span>Live Tracking &amp; Status</span>
                        {activeScenario === "track" && (
                          <span className="text-[10px] bg-cyan-500/20 text-cyan-300 font-bold px-2 py-0.5 rounded-full border border-cyan-500/30">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="text-slate-400 text-xs mt-0.5">Live tracking link, slot confirmation &amp; updates</div>
                    </div>
                  </div>
                  <span className="text-cyan-400 text-xs font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform shrink-0 ml-2">
                    <span>Test Flow</span>
                    <span>&rarr;</span>
                  </span>
                </button>
              </div>
            </div>

            {/* Right Column: Authentic iPhone 16 Smartphone Mockup */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[340px] sm:max-w-[360px] aspect-[9/16] max-h-[580px] rounded-[52px] bg-[#1a1a1e] p-[7px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8),0_0_30px_rgba(16,185,129,0.15)] border-[2.5px] border-[#2c2c30] ring-1 ring-white/20 select-none flex flex-col justify-between">
                
                {/* Left Hardware Buttons (Action Button & Volume Rockers) */}
                <div className="absolute -left-[5px] top-[90px] w-[3px] h-6 bg-[#3a3a40] rounded-l-xs border-l border-white/20" />
                <div className="absolute -left-[5px] top-[128px] w-[3px] h-11 bg-[#3a3a40] rounded-l-xs border-l border-white/20" />
                <div className="absolute -left-[5px] top-[182px] w-[3px] h-11 bg-[#3a3a40] rounded-l-xs border-l border-white/20" />

                {/* Right Hardware Buttons (Side Power Button & iPhone 16 Camera Control Button) */}
                <div className="absolute -right-[5px] top-[135px] w-[3px] h-14 bg-[#3a3a40] rounded-r-xs border-r border-white/20" />
                <div className="absolute -right-[5px] top-[235px] w-[3px] h-16 bg-[#25252a] rounded-r-xs border-r border-[#40404a]" title="iPhone 16 Camera Control" />

                {/* Phone Screen Container with iPhone Ultra-Thin Uniform Bezel */}
                <div className="relative w-full h-full bg-[#EFEAE2] rounded-[45px] overflow-hidden flex flex-col justify-between shadow-inner">
                  
                  {/* Top Status Bar (Real-time Clock, Dynamic Island, 5G, Battery) */}
                  <div className="bg-[#005D4B] text-white px-5 pt-2.5 pb-1 flex items-center justify-between text-[11px] font-semibold tracking-tight z-20">
                    <span className="tabular-nums font-bold tracking-tight text-[11.5px] pl-1">{sandboxTime}</span>
                    
                    {/* Real iPhone 16 Dynamic Island */}
                    <div className="w-[98px] h-[25px] bg-black rounded-full flex items-center justify-between px-2.5 shadow-md">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#0a0f1d] border border-slate-800 flex items-center justify-center relative">
                        <div className="w-1 h-1 rounded-full bg-blue-950/90" />
                      </div>
                      <div className="w-2 h-2 rounded-full bg-[#0d0d0d]" />
                    </div>

                    <div className="flex items-center gap-1.5 text-[9.5px] pr-1">
                      <div className="flex items-end gap-[1.5px] h-2.5">
                        <div className="w-[2.5px] h-1 bg-white rounded-2xs" />
                        <div className="w-[2.5px] h-1.5 bg-white rounded-2xs" />
                        <div className="w-[2.5px] h-2 bg-white rounded-2xs" />
                        <div className="w-[2.5px] h-2.5 bg-white rounded-2xs" />
                      </div>
                      <span className="font-bold text-[9px]">5G</span>
                      <div className="flex items-center">
                        <div className="w-4.5 h-2.5 rounded-[3px] border border-white/90 p-[1px] flex items-center">
                          <div className="w-full h-full bg-white rounded-[1.5px]" />
                        </div>
                        <div className="w-[1.5px] h-1 bg-white/90 rounded-r-[1px] -ml-[0.5px]" />
                      </div>
                    </div>
                  </div>

                  {/* WhatsApp Brand Header */}
                  <div className="bg-[#005D4B] text-white px-2.5 py-2 flex items-center justify-between shadow-md z-20 border-b border-[#004d3e]">
                    <div className="flex items-center gap-1.5">
                      <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-sm font-bold overflow-hidden shadow-sm">
                        {data.botAvatar}
                      </div>
                      <div className="leading-tight">
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-bold tracking-tight text-white">{data.botName}</span>
                          <span className="w-3.5 h-3.5 rounded-full bg-emerald-400 text-[#005D4B] flex items-center justify-center text-[9px] font-black">
                            ✓
                          </span>
                        </div>
                        <div className="text-[9.5px] text-emerald-200/90 font-medium">
                          {isTypingScenario ? (
                            <span className="text-emerald-100 font-semibold animate-pulse">typing...</span>
                          ) : (
                            <span>Online • Wapzio AI Bot</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleSimulate("order")}
                        className="text-[10px] font-semibold bg-white/15 hover:bg-white/25 px-2 py-1 rounded-md text-white border border-white/20 cursor-pointer transition-colors"
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  {/* WhatsApp Chat Messages Stream */}
                  <div
                    className="flex-1 p-2.5 overflow-y-auto space-y-2 bg-[#EFEAE2] text-xs select-none [&::-webkit-scrollbar]:hidden [scrollbar-width:none] [-ms-overflow-style:none]"
                    style={{
                      backgroundImage: `radial-gradient(#d1c7b7 0.75px, transparent 0.75px)`,
                      backgroundSize: "16px 16px",
                    }}
                  >
                    {/* Date pill */}
                    <div className="text-center my-1">
                      <span className="bg-white/80 backdrop-blur-xs text-slate-600 text-[9.5px] font-bold px-2.5 py-0.5 rounded shadow-xs uppercase tracking-wider">
                        TODAY
                      </span>
                    </div>

                    {/* Default Welcome Greeting */}
                    <div className="flex justify-start animate-in fade-in duration-200">
                      <div className="bg-white text-slate-900 p-2.5 rounded-2xl rounded-tl-none max-w-[90%] shadow-xs border border-slate-200/70">
                        <p className="font-bold text-[#005D4B] text-[11px]">👋 Welcome to {data.botName}!</p>
                        <p className="text-[10.5px] text-slate-600 mt-0.5">
                          Tap any scenario on the left to test the live bot flow.
                        </p>
                      </div>
                    </div>

                    {/* Dynamic Simulated Messages */}
                    {simulatedMessages.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-1 duration-200`}
                      >
                        <div
                          className={`p-2.5 rounded-2xl max-w-[90%] shadow-xs ${
                            msg.sender === "user"
                              ? "bg-[#DCF8C6] text-slate-900 rounded-tr-none border border-emerald-200/60"
                              : "bg-white text-slate-900 rounded-tl-none border border-slate-200/70"
                          }`}
                        >
                          <p className="text-[11px] leading-snug">{msg.text}</p>
                          {msg.card && (
                            <div className="mt-1.5 p-2 bg-emerald-50/90 rounded-lg border border-emerald-200 text-emerald-950 font-medium text-[10px] leading-relaxed">
                              {msg.card}
                            </div>
                          )}
                          <div className="flex items-center justify-end gap-1 text-[9px] text-slate-400 mt-1">
                            <span>{msg.time}</span>
                            {msg.sender === "user" && <CheckCheck className="w-3 h-3 text-blue-500" />}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* WhatsApp Bottom Input Bar & iOS Home Indicator */}
                  <div className="bg-[#F0F2F5] px-2 pt-2 pb-1.5 flex flex-col border-t border-slate-200/80 z-20">
                    <div className="flex items-center gap-1.5">
                      <div className="flex-1 bg-white rounded-full px-2.5 py-1.5 flex items-center gap-2 border border-slate-200 shadow-xs">
                        <Smile className="w-4 h-4 text-slate-400 cursor-pointer" />
                        <span className="text-[10.5px] text-slate-400 flex-1">Message</span>
                        <Paperclip className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                        <Camera className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                      </div>
                      <div className="w-7 h-7 rounded-full bg-[#00A884] flex items-center justify-center text-white shadow-xs">
                        <Mic className="w-3.5 h-3.5" />
                      </div>
                    </div>
                    {/* iPhone 16 Bottom Home Indicator Bar */}
                    <div className="w-28 h-1 bg-slate-800/80 rounded-full mx-auto mt-2 mb-0.5" />
                  </div>

                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════════ */}
      {/* FAQ ACCORDION */}
      {/* ══════════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14 space-y-2">
            <div className="text-xs font-bold uppercase tracking-widest text-emerald-600">Got Questions?</div>
            <h2 className="text-3xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
            <p className="text-slate-600 text-sm">Everything you need to know about setting up Wapzio for {data.title}.</p>
          </div>

          <div className="space-y-4">
            {data.faqs.map((faq, idx) => (
              <div key={idx} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full flex items-center justify-between font-bold text-slate-900 text-left text-base"
                >
                  <span>{faq.q}</span>
                  <span className="text-emerald-600 text-xl font-bold ml-4">
                    {activeFaq === idx ? "−" : "+"}
                  </span>
                </button>
                {activeFaq === idx && (
                  <div className="mt-3 text-sm text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════════ */}
      {/* CALL TO ACTION BANNER */}
      {/* ══════════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900 text-white border-t border-emerald-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs sm:text-sm font-bold">
            <span>⚡ Ready in under 10 minutes</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            Turn WhatsApp into Your #1 Growth &amp; Revenue Channel.
          </h2>

          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto">
            Join hundreds of {data.title.toLowerCase()} scaling their bookings, payments, and client retention on WhatsApp.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Button
              onClick={() => router.push(ROUTES.SignUp)}
              className="w-full sm:w-auto h-13 px-9 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-black text-base shadow-xl shadow-emerald-500/25 hover:scale-105 transition-all"
            >
              <span>Start 14-Day Free Trial</span>
              <ArrowRight className="w-5 h-5 ml-1" />
            </Button>
          </div>

          <div className="pt-4 text-xs text-slate-400">
            No credit card required • Instant Meta API setup • Cancel anytime
          </div>
        </div>
      </section>
    </ProductLayout>
  );
}
