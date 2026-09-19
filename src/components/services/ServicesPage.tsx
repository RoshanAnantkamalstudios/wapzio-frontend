"use client";

import React, { useState } from "react";
import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import {
  Brain,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Headphones,
  Database,
  Globe2,
  Zap,
  ChevronDown,
  ChevronUp,
  Settings2,
  Users2,
  Clock,
  PhoneCall,
  MessageSquare,
  BadgeCheck,
  Send,
  CalendarCheck,
  BarChart3,
  Bot,
  Laptop,
  Check,
  Building2,
  ShoppingBag,
  Stethoscope,
  GraduationCap,
  Car,
  Briefcase,
  HelpCircle,
  Mail,
  Phone,
  User,
  MessageCircle,
  Activity,
  Workflow,
  Server,
  Lock,
  ArrowUpRight,
  ShoppingCart,
  Inbox,
  Kanban,
  Tags,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ScrollReveal } from "@/src/components/landing/ScrollReveal";

export default function ServicesPage() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [selectedIndustry, setSelectedIndustry] = useState<number>(0);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    serviceNeeded: "Full-Suite WhatsApp & AI Implementation",
    message: "",
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
  };

  const stats = [
    {
      value: "500+",
      label: "Automations Deployed",
      desc: "Across E-Commerce, Real Estate, Healthcare & B2B SaaS",
    },
    {
      value: "48 Hours",
      label: "Average Go-Live Time",
      desc: "Fast-tracked Meta Cloud API onboarding & bot launch",
    },
    {
      value: "99.9%",
      label: "API Reliability SLA",
      desc: "Enterprise-grade uptime & delivery guarantee",
    },
    {
      value: "24/7",
      label: "Dedicated Solution SLA",
      desc: "Direct access to WhatsApp & AI implementation architects",
    },
  ];

  const services = [
    {
      icon: <BadgeCheck className="w-6 h-6 text-emerald-500" />,
      tag: "Meta Official",
      title: "Meta Cloud API Setup & Green Tick Verification",
      description:
        "Full provisioning of the official WhatsApp Cloud API, zero-downtime phone number porting from WhatsApp Business App, Meta Business Manager verification, and official Green Tick badge submission.",
      highlights: [
        "Meta Business Manager & Display Name verification approval",
        "Official Green Verified Badge application & direct partner escalation",
        "Zero-downtime phone number porting preserving customer chats",
        "High-tier messaging limit upgrade assistance (Tier 1/2/3/Unlimited)",
      ],
    },
    {
      icon: <Brain className="w-6 h-6 text-teal-500" />,
      tag: "Generative AI",
      title: "Custom RAG AI WhatsApp & Voice Agent Development",
      description:
        "Bespoke RAG AI agents trained on your product documents, catalogs, website URLs, and FAQs with strict zero-hallucination guardrails, voice note transcription, and multi-lingual support.",
      highlights: [
        "Vector database embedding of PDFs, CSVs, URLs & store catalogs",
        "Multi-lingual auto-detection supporting 95+ languages & dialects",
        "Voice note transcription & audio voice response synthesis",
        "Automated calendar booking (Google Calendar & Calendly) in chat",
      ],
    },
    {
      icon: <Database className="w-6 h-6 text-cyan-500" />,
      tag: "E-Commerce & CRM",
      title: "Shopify, CRM & Custom Webhook Architecture",
      description:
        "Seamless 2-way data pipelines connecting WhatsApp to Shopify, WooCommerce, HubSpot, Salesforce, Zoho, Google Sheets, or custom ERP systems via REST APIs and webhooks.",
      highlights: [
        "Automated Shopify / WooCommerce abandoned cart recovery sequences",
        "COD verification, order dispatch & tracking webhook alerts",
        "Bi-directional contact sync, tags & Kanban deal pipeline updates",
        "Custom REST API middleware & secure webhook endpoint deployment",
      ],
    },
    {
      icon: <Workflow className="w-6 h-6 text-emerald-600" />,
      tag: "Chatbot Design",
      title: "Visual Chatbot Flows & Interactive Native Forms",
      description:
        "Design and deployment of drag-and-drop branching chatbots, multi-day nurture drip sequences, interactive Quick Reply buttons, 10-item List pickers, and WhatsApp Native Forms.",
      highlights: [
        "Visual branching conversation flows with logic conditions (IF/ELSE)",
        "WhatsApp Native Forms (Flows) for multi-field data collection",
        "Interactive product catalog & collection showcase in chat",
        "Automated drip nurture sequences with delay timers & condition checks",
      ],
    },
    {
      icon: <Send className="w-6 h-6 text-teal-600" />,
      tag: "Marketing & Ads",
      title: "Managed Broadcast Campaigns & Click-to-WhatsApp Ads",
      description:
        "Campaign strategy, Meta template drafting & approvals, audience segmentation by tags, and Click-to-WhatsApp (CTWA) ad funnel tracking for maximum return on ad spend.",
      highlights: [
        "Meta-approved promotional message template creation & compliance check",
        "Audience tagging, smart segmentation & opt-in consent management",
        "Click-to-WhatsApp (CTWA) Meta Ads setup & conversion pixel tracking",
        "Comprehensive deliverability, read-rate & conversion analytics reports",
      ],
    },
    {
      icon: <Headphones className="w-6 h-6 text-cyan-600" />,
      tag: "Enterprise SLA",
      title: "Shared Team Inbox Rollout & 24/7 Dedicated SLA",
      description:
        "Multi-agent Shared Inbox configuration with role-based access, automated round-robin chat routing, Kanban deal stages, agent performance tracking, and 24/7 VIP priority SLA.",
      highlights: [
        "Multi-agent concurrent login setup for sales, support & billing teams",
        "Automated round-robin chat assignment & workload balancing",
        "Private internal agent notes (@mentions) & SLA escalation triggers",
        "Dedicated private Slack / WhatsApp VIP channel with 15-min critical SLA",
      ],
    },
  ];

  const workflowSteps = [
    {
      step: "01",
      title: "Discovery & Architecture Blueprint",
      desc: "We analyze your customer touchpoints, existing tech stack, and goals to map out high-converting conversational journeys.",
      badge: "Strategy Call",
    },
    {
      step: "02",
      title: "Meta API & Knowledge Vector Ingestion",
      desc: "Our engineers configure your official Meta WABA, embed your company docs into our RAG vector DB, and build custom prompt logic.",
      badge: "API & AI Setup",
    },
    {
      step: "03",
      title: "CRM Webhooks & Sandbox QA",
      desc: "We test 2-way data sync, abandoned cart recovery triggers, edge-case fallback routing, and live agent handover escalations.",
      badge: "Simulation Testing",
    },
    {
      step: "04",
      title: "Go-Live, Training & Weekly Reviews",
      desc: "Seamless zero-downtime production deployment, followed by hands-on training for your agents and ongoing weekly KPI reviews.",
      badge: "Production Launch",
    },
  ];

  const industryBlueprints = [
    {
      category: "E-Commerce & D2C Brands",
      icon: <ShoppingBag className="w-5 h-5 text-emerald-500" />,
      title: "Abandoned Cart Recovery, COD Confirmation & Order Tracking",
      description:
        "Recover lost checkouts on autopilot with personalized discount codes, verify Cash-on-Delivery orders to slash RTO rates, and showcase interactive product catalogs directly in chat.",
      stats: "42% Average Cart Recovery Rate",
      steps: [
        "Shopify / WooCommerce Webhook: Triggers on cart abandonment (30-min delay)",
        "Interactive WhatsApp Message: Shows abandoned items + 1-click checkout discount button",
        "COD Verification Flow: Validates delivery address before dispatch to reduce returns",
        "Post-Purchase Alerts: Automated shipping tracking, review collection & replenishment nudges",
      ],
    },
    {
      category: "Real Estate & Property Developers",
      icon: <Building2 className="w-5 h-5 text-teal-500" />,
      title: "Automated Site-Visit Booking & Instant Brochure Dispatch",
      description:
        "Qualify prospective buyers by budget and location preferences, instantly dispatch high-res PDF floorplans and walkthrough videos, and book calendar site inspections.",
      stats: "3.4x Faster Site-Visit Conversions",
      steps: [
        "Trigger: Click-to-WhatsApp Meta Ad or Website QR Code",
        "AI Qualification: Discovers budget range, BHK preference, and purchase timeline",
        "Instant Dispatch: Sends high-resolution project brochure & floorplan PDF",
        "Calendar Booking: Direct integration with Google Calendar / Calendly for site visits",
      ],
    },
    {
      category: "Healthcare & Clinics",
      icon: <Stethoscope className="w-5 h-5 text-cyan-500" />,
      title: "Doctor Appointment Booking & Automated Lab Report Delivery",
      description:
        "Let patients select doctors, check available time slots, complete pre-consultation intake forms, and receive automated reminders that virtually eliminate no-shows.",
      stats: "78% Reduction in Appointment No-Shows",
      steps: [
        "Inbound Trigger: Patient sends message or scans clinic QR code",
        "Interactive List Menu: Selects medical specialty, doctor, and preferred time slot",
        "WhatsApp Native Form: Collects patient details & symptoms prior to visit",
        "Automated Reminder Drip: Sends reminder alerts 24 hours and 2 hours before the slot",
      ],
    },
    {
      category: "Education & EdTech",
      icon: <GraduationCap className="w-5 h-5 text-emerald-500" />,
      title: "Student Lead Qualification & Webinar Attendance Funnels",
      description:
        "Automate course syllabus downloads, qualify prospective student interests via interactive discovery questions, and send automated webinar reminders with direct join links.",
      stats: "5.2x Faster Lead-to-Counselor Connect",
      steps: [
        "Ad Trigger: Student clicks Meta Ad for course enrollment",
        "Instant Delivery: Auto-dispatches syllabus PDF & course fee structure",
        "Counselor Routing: High-intent students routed directly to admission counselors",
        "Webinar Sequence: Sends calendar invite + WhatsApp reminder 15 minutes before start",
      ],
    },
    {
      category: "Automotive & Dealerships",
      icon: <Car className="w-5 h-5 text-teal-500" />,
      title: "Test-Drive Scheduling & Periodic Service Alerts",
      description:
        "Showcase vehicle models with interactive carousels, book test-drives assigned to dealership reps, and schedule automated periodic maintenance reminders.",
      stats: "64% Increase in Test-Drive Bookings",
      steps: [
        "Trigger: Inbound inquiry from Facebook/Instagram ad or showroom QR code",
        "Model Carousel: Interactive vehicle cards with specs, variants & on-road pricing",
        "Test-Drive Booking: Confirms slot and assigns customer to showroom sales executive",
        "Service Reminders: Automated 6-month periodic maintenance & insurance renewal alerts",
      ],
    },
    {
      category: "B2B SaaS & Financial Services",
      icon: <Briefcase className="w-5 h-5 text-cyan-500" />,
      title: "24/7 Inbound Lead Qualification & Demo Booking",
      description:
        "Qualify high-value enterprise leads, collect verified business emails and requirements, and schedule discovery calls with account executives inside the chat.",
      stats: "<2 Min Average Lead Qualification Time",
      steps: [
        "Website Trigger: Visitor clicks 'Chat with Solutions Architect' widget",
        "RAG AI Agent: Answers technical questions, pricing queries, and compliance details",
        "Lead Scoring: Evaluates company size and budget to route to Enterprise rep",
        "Calendar Scheduling: Embeds live calendar slots to confirm demo time instantly",
      ],
    },
  ];

  const safeguards = [
    {
      icon: <BadgeCheck className="w-6 h-6 text-emerald-500" />,
      title: "Official Meta Tech Partner",
      desc: "Direct integration with the official Meta WhatsApp Cloud API. 100% compliant with Meta Business Messaging guidelines with zero risk of account bans.",
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-teal-500" />,
      title: "DPDP Act 2023 & GDPR Compliant",
      desc: "Built-in opt-in/opt-out consent audit ledger, end-to-end data encryption, and full compliance with India's Digital Personal Data Protection Act 2023.",
    },
    {
      icon: <Clock className="w-6 h-6 text-cyan-500" />,
      title: "Guaranteed 48-Hour Rollout",
      desc: "Fast-tracked onboarding process ensures your official WhatsApp Business API, chatbot flows, and team inbox are fully operational in 48 hours.",
    },
    {
      icon: <Headphones className="w-6 h-6 text-emerald-600" />,
      title: "Dedicated VIP Support SLA",
      desc: "Direct private Slack or WhatsApp VIP channel with your assigned Solutions Architect, backed by a 15-minute emergency incident response SLA.",
    },
  ];

  const relatedSolutions = [
    {
      title: "AI WhatsApp Agent",
      desc: "Deploy RAG AI chatbots trained on your company documents, PDFs, and website.",
      href: "/ai-whatsapp-agent",
      icon: <Brain className="w-5 h-5 text-emerald-500" />,
    },
    {
      title: "WhatsApp Automation",
      desc: "Visual drag-and-drop chatbot builder for branching flows, buttons, and webhooks.",
      href: "/whatsapp-automation",
      icon: <Workflow className="w-5 h-5 text-teal-500" />,
    },
    {
      title: "WhatsApp CRM & Team Inbox",
      desc: "Centralize customer conversations, Kanban pipelines, and team assignments.",
      href: "/whatsapp-crm",
      icon: <MessageCircle className="w-5 h-5 text-cyan-500" />,
    },
    {
      title: "Abandoned Cart Recovery",
      desc: "Recover 45%+ of lost checkouts with automated high-converting WhatsApp reminders.",
      href: "/abandoned-cart-recovery",
      icon: <ShoppingCart className="w-5 h-5 text-emerald-600" />,
    },
  ];

  const faqs = [
    {
      q: "How fast can Wapzio deploy our custom WhatsApp automation?",
      a: "Standard setups (Meta Cloud API, Shared Team Inbox, and core chatbots) go live in 24 to 48 hours. Advanced custom RAG AI agents, Shopify integrations, and complex CRM pipelines typically take 3 to 5 business days from initial discovery.",
    },
    {
      q: "Will we lose our existing WhatsApp conversations or phone number?",
      a: "Not at all. We guide you through zero-downtime phone number porting from your existing WhatsApp Business App to the official Meta Cloud API, preserving your verified identity and customer touchpoints.",
    },
    {
      q: "Do you guarantee Meta Green Tick verification?",
      a: "While final approval rests with Meta's strict brand notoriety criteria, our solutions architects prepare your official media portfolio, verify business registry compliance, and submit the application through direct partner channels, achieving the highest possible approval rate.",
    },
    {
      q: "Can you integrate WhatsApp with our in-house custom ERP or database?",
      a: "Yes! Our engineering team builds custom REST API middleware and secure webhook listeners to connect Wapzio with any proprietary database, Postgres, MySQL, MongoDB, or internal enterprise dashboard.",
    },
    {
      q: "Do you offer ongoing campaign management and bot optimization?",
      a: "Yes. Our Managed Services tier includes dedicated solution architects who handle promotional broadcast scheduling, copy optimization, deliverability monitoring, and weekly performance reviews.",
    },
    {
      q: "How do we get started with Wapzio Professional Services?",
      a: "Simply choose your required service or submit the consultation form below, and our solutions team will prepare a tailored implementation roadmap within 4 hours.",
    },
  ];

  return (
    <ProductLayout>
      <div className="relative overflow-x-hidden bg-white text-slate-800 font-sans selection:bg-emerald-500 selection:text-white">
        
        {/* ========================================================================= */}
        {/* HERO SECTION                                                              */}
        {/* ========================================================================= */}
        <section className="relative pt-6 sm:pt-10 lg:pt-14 pb-16 sm:pb-24 overflow-hidden bg-gradient-to-b from-emerald-50/50 via-white to-slate-50/40 border-b border-slate-100">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              
              {/* Left Column: Hero Text */}
              <div className="lg:col-span-6 text-center lg:text-left">
                <ScrollReveal variant="fade-up" delay={50}>
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200/80 text-emerald-800 text-xs sm:text-sm font-semibold mb-6">
                    <BadgeCheck className="w-4 h-4 text-emerald-600" />
                    Official Meta Tech Partner • Professional Implementation Services
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="fade-up" delay={120}>
                  <h1 className="text-3xl sm:text-5xl lg:text-[50px] xl:text-[56px] font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-6 max-w-xl mx-auto lg:mx-0">
                    <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">WhatsApp CRM</span> & Automation Development Services
                  </h1>
                </ScrollReveal>

                <ScrollReveal variant="fade-up" delay={180}>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0 mb-8">
                    From official Meta Cloud API setup and Green Tick verification to custom RAG AI agents, Shopify cart recovery, and 2-way CRM data pipelines — our dedicated solutions architects handle your entire rollout with a 48-hour SLA.
                  </p>
                </ScrollReveal>

                <ScrollReveal variant="fade-up" delay={240}>
                  <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-8">
                    <Button
                      onClick={() => {
                        const el = document.getElementById("consultation-form");
                        el?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-6 rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02]"
                    >
                      Book a Free Consultation <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        const el = document.getElementById("services-grid");
                        el?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="w-full sm:w-auto border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-7 py-6 rounded-xl"
                    >
                      Explore Services
                    </Button>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="fade-up" delay={300}>
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-5 sm:gap-6 text-xs sm:text-sm text-slate-500 font-medium">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Meta Verified Engineers
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 48-Hour Rapid Rollout
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Zero Downtime Migration
                    </span>
                  </div>
                </ScrollReveal>
              </div>

              {/* Right Column: 3D Studio Mockup Visual Image */}
              <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
                <ScrollReveal variant="fade-up" delay={200} className="w-full flex justify-center lg:justify-end">
                  <div className="relative w-full max-w-[560px] xl:max-w-[620px]">
                    <Image
                      src="/assets/images/services-hero.png"
                      alt="Wapzio Enterprise WhatsApp & AI Services Dashboard"
                      width={1200}
                      height={900}
                      priority
                      className="w-full h-auto object-contain drop-shadow-2xl rounded-2xl"
                    />
                  </div>
                </ScrollReveal>
              </div>

            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* STATS STRIP                                                               */}
        {/* ========================================================================= */}
        <section className="py-12 bg-slate-900 text-white border-y border-slate-800">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {stats.map((stat, i) => (
                <ScrollReveal key={i} variant="card" delay={i * 80}>
                  <div className="text-center sm:text-left">
                    <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-emerald-400 tracking-tight mb-1">
                      {stat.value}
                    </div>
                    <div className="text-sm font-bold text-slate-200 mb-1">{stat.label}</div>
                    <div className="text-xs text-slate-400">{stat.desc}</div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CORE SERVICES GRID                                                        */}
        {/* ========================================================================= */}
        <section id="services-grid" className="py-16 sm:py-24 bg-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/70 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Comprehensive Capabilities
                </span>
                <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
                  Full-Lifecycle Conversational Engineering
                </h2>
                <p className="text-base sm:text-lg text-slate-600">
                  Whether you need fast-tracked Meta Cloud API onboarding or an enterprise multi-channel conversational ecosystem, our specialists handle every layer.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service, idx) => (
                <ScrollReveal key={idx} variant="card" delay={idx * 60}>
                  <div className="h-full bg-white rounded-3xl border border-slate-200/90 p-7 sm:p-8 shadow-sm hover:shadow-xl hover:border-emerald-300 transition-all flex flex-col justify-between group">
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                          {service.icon}
                        </div>
                        <span className="text-xs font-bold px-3 py-1 bg-slate-100 text-slate-700 rounded-full">
                          {service.tag}
                        </span>
                      </div>

                      <h3 className="text-xl font-bold text-slate-900 mb-2.5 group-hover:text-emerald-600 transition-colors">
                        {service.title}
                      </h3>
                      
                      <p className="text-sm text-slate-600 leading-relaxed mb-6">
                        {service.description}
                      </p>

                      <div className="space-y-2.5 mb-6">
                        <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                          Key Deliverables:
                        </div>
                        {service.highlights.map((item, dIdx) => (
                          <div key={dIdx} className="flex items-start gap-2.5 text-xs text-slate-600">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 mt-auto flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-600">
                        Turnaround: 48h - 5 Days
                      </span>
                      <Button
                        onClick={() => {
                          setFormData({
                            ...formData,
                            serviceNeeded: service.title,
                          });
                          const el = document.getElementById("consultation-form");
                          el?.scrollIntoView({ behavior: "smooth" });
                        }}
                        variant="ghost"
                        className="text-xs font-bold text-slate-700 hover:text-emerald-600 p-0 h-auto"
                      >
                        Request This Service <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </Button>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>

          </div>
        </section>

        {/* ========================================================================= */}
        {/* 4-STEP METHODOLOGY                                                        */}
        {/* ========================================================================= */}
        <section className="py-16 sm:py-24 bg-slate-900 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />
          
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
            
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Proven Delivery Framework
                </span>
                <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
                  How We Implement Your Automation
                </h2>
                <p className="text-base sm:text-lg text-slate-300">
                  A structured, risk-free 4-step framework guaranteeing zero disruption to your daily operations.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {workflowSteps.map((m, idx) => (
                <ScrollReveal key={idx} variant="card" delay={idx * 100}>
                  <div className="h-full bg-slate-800/90 backdrop-blur-sm border border-slate-700/80 rounded-3xl p-7 relative hover:border-emerald-500/60 transition-all flex flex-col justify-between group">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-3xl font-black text-emerald-400/40 group-hover:text-emerald-400 transition-colors">
                          {m.step}
                        </span>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                          {m.badge}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-white mb-2">{m.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {m.desc}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>

          </div>
        </section>

        {/* ========================================================================= */}
        {/* INDUSTRY BLUEPRINTS (INTERACTIVE TABS)                                    */}
        {/* ========================================================================= */}
        <section className="py-16 sm:py-24 bg-slate-50 border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-14">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Industry Blueprints
                </span>
                <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
                  Custom-Tailored For Your Vertical
                </h2>
                <p className="text-base sm:text-lg text-slate-600">
                  Pre-configured conversational playbooks, compliance rules, and triggers designed specifically for your industry.
                </p>
              </div>
            </ScrollReveal>

            {/* Horizontal Industry Tab Selector */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-10">
              {industryBlueprints.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedIndustry(idx)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    selectedIndustry === idx
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20 scale-105"
                      : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {item.icon}
                  <span>{item.category}</span>
                </button>
              ))}
            </div>

            {/* Selected Industry Card Display */}
            <ScrollReveal variant="fade-up" delay={100}>
              <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xl shadow-slate-200/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-6">
                  <div>
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
                      {industryBlueprints[selectedIndustry].category} Playbook
                    </span>
                    <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
                      {industryBlueprints[selectedIndustry].title}
                    </h3>
                  </div>
                  <div className="px-4 py-2 bg-emerald-100 text-emerald-800 rounded-xl font-bold text-xs sm:text-sm self-start sm:self-auto shrink-0">
                    {industryBlueprints[selectedIndustry].stats}
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  {industryBlueprints[selectedIndustry].description}
                </p>

                <div className="space-y-3 mb-8">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Conversational Workflow Progression:
                  </div>
                  {industryBlueprints[selectedIndustry].steps.map((step, sIdx) => (
                    <div
                      key={sIdx}
                      className="flex items-start gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-xs sm:text-sm text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
                  <div className="text-xs text-slate-500">
                    Ready to launch this blueprint for {industryBlueprints[selectedIndustry].category}?
                  </div>
                  <Button
                    onClick={() => {
                      setFormData({
                        ...formData,
                        serviceNeeded: `Industry Blueprint: ${industryBlueprints[selectedIndustry].category}`,
                      });
                      const el = document.getElementById("consultation-form");
                      el?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-4 rounded-xl text-xs"
                  >
                    Deploy This Playbook <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Button>
                </div>
              </div>
            </ScrollReveal>

          </div>
        </section>

        {/* ========================================================================= */}
        {/* ENTERPRISE SAFEGUARDS & COMPLIANCE                                        */}
        {/* ========================================================================= */}
        <section className="py-16 sm:py-24 bg-white border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Enterprise Security & SLA
                </span>
                <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
                  Built for Mission-Critical Operations
                </h2>
                <p className="text-base sm:text-lg text-slate-600">
                  We adhere strictly to Meta messaging compliance, data privacy laws, and high-availability uptime standards.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {safeguards.map((item, idx) => (
                <ScrollReveal key={idx} variant="card" delay={idx * 80}>
                  <div className="h-full bg-slate-50 rounded-3xl p-6 sm:p-7 border border-slate-200/80 hover:border-emerald-300 hover:bg-white hover:shadow-lg transition-all flex flex-col justify-between">
                    <div>
                      <div className="p-3 rounded-2xl bg-white border border-slate-200 w-fit mb-4 text-emerald-600 shadow-sm">
                        {item.icon}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mb-2">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>

          </div>
        </section>

        {/* ========================================================================= */}
        {/* CONSULTATION & INQUIRY FORM                                               */}
        {/* ========================================================================= */}
        <section id="consultation-form" className="py-16 sm:py-24 bg-gradient-to-b from-slate-50 via-white to-emerald-50/30">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              
              {/* Left Info Column */}
              <div className="lg:col-span-5">
                <ScrollReveal variant="fade-up">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                    Direct Consultation
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-1 mb-4">
                    Ready to Automate Your Conversational Pipeline?
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 mb-6 leading-relaxed">
                    Speak directly with a Wapzio WhatsApp Solutions Architect. We will review your current systems, map high-ROI bot journeys, and share an actionable timeline.
                  </p>

                  <div className="space-y-4 mb-8">
                    <div className="flex items-center gap-3 text-sm text-slate-700">
                      <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
                        <Clock className="w-4 h-4" />
                      </div>
                      <span>Free 30-minute discovery & architecture session</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-700">
                      <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <span>NDA protected & Meta compliance guaranteed</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-700">
                      <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <span>Custom turnaround in as fast as 48 hours</span>
                    </div>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm text-xs text-slate-600">
                    <span className="font-bold text-slate-800">Need emergency enterprise support?</span>{" "}
                    Contact our solutions desk directly at{" "}
                    <a href="mailto:support@wapzio.com" className="text-emerald-600 font-semibold underline">
                      support@wapzio.com
                    </a>
                  </div>
                </ScrollReveal>
              </div>

              {/* Right Form Column */}
              <div className="lg:col-span-7">
                <ScrollReveal variant="card" delay={150}>
                  <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-2xl shadow-slate-200/60">
                    {formSubmitted ? (
                      <div className="py-12 text-center">
                        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                          <CheckCircle2 className="w-9 h-9" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">
                          Consultation Request Received!
                        </h3>
                        <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
                          Thank you, {formData.name || "there"}. A Wapzio WhatsApp Solutions Architect will review your scope for <strong>{formData.serviceNeeded}</strong> and contact you within 4 hours.
                        </p>
                        <Button
                          onClick={() => setFormSubmitted(false)}
                          variant="outline"
                          className="border-slate-300 font-bold"
                        >
                          Submit Another Inquiry
                        </Button>
                      </div>
                    ) : (
                      <form onSubmit={handleFormSubmit} className="space-y-4">
                        <h3 className="text-xl font-bold text-slate-900 mb-1">
                          Request a Tailored Implementation Proposal
                        </h3>
                        <p className="text-xs text-slate-500 mb-4">
                          Fill in your details below and our solutions team will prepare a custom proposal.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Your Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={formData.name}
                              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                              placeholder="e.g. John Doe"
                              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Business Email *
                            </label>
                            <input
                              type="email"
                              required
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                              placeholder="john@company.com"
                              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              WhatsApp Phone Number *
                            </label>
                            <input
                              type="tel"
                              required
                              value={formData.phone}
                              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                              placeholder="+1 (555) 000-0000"
                              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Primary Service Required
                            </label>
                            <select
                              value={formData.serviceNeeded}
                              onChange={(e) => setFormData({ ...formData, serviceNeeded: e.target.value })}
                              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent font-medium text-slate-700"
                            >
                              <option value="Full-Suite WhatsApp & AI Implementation">Full-Suite WhatsApp & AI Implementation</option>
                              <option value="Meta Cloud API & Green Tick Setup">Meta Cloud API & Green Tick Setup</option>
                              <option value="Custom RAG AI WhatsApp Agent">Custom RAG AI WhatsApp Agent</option>
                              <option value="Shopify & CRM 2-Way Sync">Shopify & CRM 2-Way Sync</option>
                              <option value="Visual Bot Flows & Native Forms">Visual Bot Flows & Native Forms</option>
                              <option value="Managed Campaigns & Click-to-WhatsApp Ads">Managed Campaigns & Click-to-WhatsApp Ads</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Company / Website Name
                          </label>
                          <input
                            type="text"
                            value={formData.company}
                            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                            placeholder="e.g. Acme Corp (acme.com)"
                            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Project Description & Requirements
                          </label>
                          <textarea
                            rows={3}
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            placeholder="Tell us about your current CRM, estimated monthly chat volumes, and any specific AI / automation requirements..."
                            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                          />
                        </div>

                        <div className="pt-2">
                          <Button
                            type="submit"
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-6 rounded-xl shadow-lg shadow-emerald-600/20 text-sm transition-all hover:scale-[1.01]"
                          >
                            Submit Consultation Request <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>
                </ScrollReveal>
              </div>

            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CROSS-LINKED RELATED SOLUTIONS                                            */}
        {/* ========================================================================= */}
        <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/70 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Platform Capabilities
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Explore Wapzio Software Solutions
                </h2>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedSolutions.map((sol, idx) => (
                <ScrollReveal key={idx} variant="card" delay={idx * 60}>
                  <Link
                    href={sol.href}
                    className="h-full bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="p-3 rounded-xl bg-emerald-50 w-fit mb-4 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                        {sol.icon}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors mb-2">
                        {sol.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed mb-4">
                        {sol.desc}
                      </p>
                    </div>
                    <div className="flex items-center text-xs font-bold text-emerald-600 group-hover:translate-x-1 transition-transform">
                      Learn More <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </div>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* FAQS ACCORDION                                                            */}
        {/* ========================================================================= */}
        <section className="py-16 sm:py-24 bg-white border-t border-slate-200">
          <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8">
            
            <ScrollReveal variant="fade-up">
              <div className="text-center mb-12">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Got Questions?
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
                  Frequently Asked Questions
                </h2>
                <p className="text-sm sm:text-base text-slate-600">
                  Everything you need to know about Wapzio Professional & Managed Implementation Services.
                </p>
              </div>
            </ScrollReveal>

            <div className="space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = activeFaq === idx;
                return (
                  <ScrollReveal key={idx} variant="fade-up" delay={idx * 40}>
                    <div
                      className={`border rounded-2xl transition-all overflow-hidden ${
                        isOpen
                          ? "border-emerald-500 bg-emerald-50/20 shadow-sm"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <button
                        onClick={() => setActiveFaq(isOpen ? null : idx)}
                        className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 font-bold text-slate-900 text-sm sm:text-base focus:outline-none"
                      >
                        <span>{faq.q}</span>
                        {isOpen ? (
                          <ChevronUp className="w-5 h-5 text-emerald-600 shrink-0" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>

          </div>
        </section>

        {/* ========================================================================= */}
        {/* BOTTOM CTA BANNER                                                         */}
        {/* ========================================================================= */}
        <section className="py-16 bg-gradient-to-br from-[#061e16] via-slate-900 to-[#041710] text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
            <ScrollReveal variant="fade-up">
              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-5">
                Launch Your Custom WhatsApp & AI Ecosystem Today
              </h2>
              <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-8">
                Join 500+ high-growth brands who trust Wapzio for official Meta API verification, custom RAG AI agents, and enterprise CRM automation.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button
                  onClick={() => router.push(ROUTES.SignUp)}
                  className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-8 py-6 rounded-xl shadow-xl shadow-emerald-500/20 text-base"
                >
                  Start Free Trial <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button
                  variant="unstyled"
                  onClick={() => {
                    const el = document.getElementById("consultation-form");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 text-white font-bold px-8 py-4 rounded-xl text-base transition-all"
                >
                  Schedule Architecture Call
                </Button>
              </div>
            </ScrollReveal>
          </div>
        </section>

      </div>
    </ProductLayout>
  );
}
