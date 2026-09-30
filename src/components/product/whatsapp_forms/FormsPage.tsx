"use client";

import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { useAppSelector } from "@/src/redux/hooks";
import { getResolvedImageUrl } from "@/src/utils/image";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  FormInput,
  Layers,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

import {
  capabilitiesFallback,
  componentsFallback,
  faqsFallback,
  stepsFallback,
} from "@/src/data/product";
import { Button } from "@/src/elements/ui/button";
import { FormsPageProps } from "@/src/types/product";
import FormsCapabilities from "./components/FormsCapabilities";
import FormsFAQs from "./components/FormsFAQs";
import FormsPalette from "./components/FormsPalette";
import FormsWorkflow from "./components/FormsWorkflow";
import RelatedPages from "@/src/components/seo/RelatedPages";

export default function FormsPage({ pageData }: FormsPageProps) {
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const page = pageData?.data;
  const isPageValid = page && page.status && page.dynamic_content;
  const dc = isPageValid ? page.dynamic_content : {};

  const primaryColor = "#059669";

  const hero = {
    badge: dc.hero?.badge || "WhatsApp Interactive Forms",
    title:
      !dc.hero?.title || dc.hero?.title?.toLowerCase().includes("live inside whatsapp")
        ? "WhatsApp Forms & Meta Flows for Interactive Conversations"
        : dc.hero.title,
    subtitle:
      dc.hero?.subtitle || (
        <>
          Capture leads, feedback, and bookings with drag-and-drop forms that render natively in WhatsApp. Seamlessly trigger{" "}
          <Link href="/whatsapp-automation" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
            WhatsApp automation
          </Link>{" "}
          sequences and sync responses directly into your{" "}
          <Link href="/whatsapp-crm" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
            WhatsApp CRM
          </Link>
          .
        </>
      ),
    button_text: dc.hero?.button_text || "Start Building Free",
    button_url: dc.hero?.button_url || ROUTES.SignUp,
    button_2_text: dc.hero?.button_2_text || "See How It Works",
    button_2_url: dc.hero?.button2_url || "#forms-workflow",
    bullets: Array.isArray(dc.hero?.bullets)
      ? dc.hero.bullets
      : ["No-code builder", "Meta Flows powered", "Keyword auto-trigger"],
    image: dc.hero?.image || null,
  };

  const workflow = {
    badge: dc.workflow?.badge || "Workflow",
    title: dc.workflow?.title || "From design to delivery in three steps",
    description:
      dc.workflow?.description ||
      "A streamlined pipeline to create and deploy forms inside WhatsApp.",
    steps: Array.isArray(dc.workflow?.steps)
      ? dc.workflow.steps
      : stepsFallback,
  };

  const capabilities = {
    badge: dc.capabilities?.badge || "Capabilities",
    title:
      dc.capabilities?.title || "Everything you need to build powerful forms",
    items: Array.isArray(dc.capabilities?.items)
      ? dc.capabilities.items
      : capabilitiesFallback,
  };

  const componentsSection = {
    badge: dc.components_section?.badge || "Field Palette",
    title: dc.components_section?.title || "Available form components",
    description:
      dc.components_section?.description ||
      "Every field type you need to capture structured data.",
    components: Array.isArray(dc.components_section?.components)
      ? dc.components_section.components
      : componentsFallback,
  };

  const faqs = {
    badge: dc.faqs?.badge || "FAQs",
    title: dc.faqs?.title || "Questions about WhatsApp Forms?",
    items: Array.isArray(dc.faqs?.items) ? dc.faqs.items : faqsFallback,
  };

  const counters = [
    { value: "3x", label: "Higher Completion", desc: "Native in-chat forms beat external links" },
    { value: "1-Click", label: "Instant Submit", desc: "Seamless inline data collection" },
    { value: "100%", label: "Meta Flows Engine", desc: "Official WhatsApp interactive form API" },
    { value: "0%", label: "Redirect Drop-off", desc: "Zero external browser loading delays" },
  ];

  return (
    <ProductLayout>
      <div className="relative overflow-x-hidden bg-white text-slate-800 font-sans text-left select-none">
        
        {/* ──── HERO SECTION (Centered Header Above + Wide Showcase Below) ──── */}
        <section className="relative pt-0 sm:pt-2 lg:pt-3 pb-16 sm:pb-24 overflow-visible">
          {/* Ambient Background Glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-emerald-50/60 via-transparent to-transparent pointer-events-none -z-10" />
          <div className="absolute top-10 left-1/4 w-72 h-72 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute top-20 right-1/4 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl pointer-events-none -z-10" />

          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            
            {/* ──── TITLE & CTAS ABOVE (CENTERED) ──── */}
            <ScrollReveal variant="fade-up" duration={700}>
              <div className="text-center max-w-4xl mx-auto flex flex-col items-center">
                {/* Pill Badge */}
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

                {/* Main Headline */}
                <h1 className="text-3xl sm:text-5xl lg:text-[56px] font-black text-slate-950 tracking-tight leading-[1.08] mb-5 max-w-3xl">
                  {hero.title || (
                    <>
                      Interactive forms that live{" "}
                      <span className="text-emerald-700">inside WhatsApp</span>
                    </>
                  )}
                </h1>

                {/* Subtitle */}
                <p className="text-base sm:text-lg lg:text-xl font-normal text-slate-600 leading-relaxed mb-8 max-w-2xl">
                  {hero.subtitle}
                </p>

                {/* Dual Rounded CTAs */}
                <div className="flex flex-wrap justify-center items-center gap-3.5 mb-8 w-full sm:w-auto">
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
                      const el = document.getElementById("forms-workflow");
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-900 font-bold text-sm sm:text-base px-7 py-3.5 h-12 transition-all hover:scale-[1.02] border border-slate-200/80 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FileText size={16} className="text-emerald-700" />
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
              className="w-full flex justify-center mt-12 sm:mt-16"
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
                    <span>Live Meta Flows Form</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20 text-white text-xs font-bold shadow-lg">
                    <Layers className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Drag & Drop Builder</span>
                  </div>
                </div>

                {/* Inner White Mockup Frame - Sized Generously with aspect-[16/9] and object-contain */}
                <div className="relative z-10 w-full aspect-[16/10] sm:aspect-[16/9] md:aspect-[16/8.5] rounded-2xl sm:rounded-3xl overflow-hidden bg-white shadow-2xl border border-white/20 p-3 sm:p-5 flex items-center justify-center">
                  <Image
                    src={getResolvedImageUrl(hero.image)}
                    alt={hero.title || "WhatsApp Forms Preview"}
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
                    Native WhatsApp In-Chat Form Submission
                  </span>
                  <span className="text-white/60 font-mono text-[11px] hidden sm:inline-block">
                    Webhook & CRM Instant Sync
                  </span>
                </div>
              </div>
            </ScrollReveal>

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

        {/* ════════════════ AEO SECTION: WHATSAPP FORMS OVERVIEW, FIELDS & WORKFLOW ════════════════ */}
        <section className="py-16 sm:py-20 bg-white border-t border-slate-100">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="max-w-4xl mx-auto space-y-12">
              {/* What Are WhatsApp Forms? */}
              <ScrollReveal variant="fade-up">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200/80 mb-3.5 inline-block">
                    In-Chat Forms Overview
                  </span>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight mb-4">
                    What Are WhatsApp Forms?
                  </h2>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                    WhatsApp Forms let businesses collect structured information from customers inside WhatsApp instead of requiring customers to leave the conversation for a separate form experience. Built on Meta&apos;s native interactive Flows technology, forms open seamlessly within the chat window to gather lead details, feedback, or appointment bookings without web redirects.
                  </p>
                </div>
              </ScrollReveal>

              {/* What Information Can WhatsApp Forms Collect? */}
              <ScrollReveal variant="fade-up" delay={100}>
                <div>
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-950 tracking-tight mb-4">
                    What Information Can WhatsApp Forms Collect?
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                    Wapzio&apos;s visual form builder supports standard input fields with customizable labels, placeholder text, and required validation settings:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                      <div className="font-bold text-slate-900 text-sm mb-1">Text &amp; Text Area</div>
                      <div className="text-xs text-slate-600">Single-line inputs, full names, addresses, and multi-line notes.</div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                      <div className="font-bold text-slate-900 text-sm mb-1">Email &amp; Phone</div>
                      <div className="text-xs text-slate-600">Validated email addresses and customer contact phone numbers.</div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                      <div className="font-bold text-slate-900 text-sm mb-1">Number</div>
                      <div className="text-xs text-slate-600">Numeric quantities, budgets, headcount, or account identifiers.</div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                      <div className="font-bold text-slate-900 text-sm mb-1">Dropdown</div>
                      <div className="text-xs text-slate-600">Compact single-select lists for cities, departments, or categories.</div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                      <div className="font-bold text-slate-900 text-sm mb-1">Single Choice</div>
                      <div className="text-xs text-slate-600">Radio button selection for mutually exclusive options.</div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                      <div className="font-bold text-slate-900 text-sm mb-1">Checkbox</div>
                      <div className="text-xs text-slate-600">Multi-select options for preferences, services, or terms acceptance.</div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                      <div className="font-bold text-slate-900 text-sm mb-1">Date Picker</div>
                      <div className="text-xs text-slate-600">Native calendar picker for bookings, reservations, and appointments.</div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70">
                      <div className="font-bold text-slate-900 text-sm mb-1">Field Validation</div>
                      <div className="text-xs text-slate-600">Toggle required fields, error prompts, and submission controls.</div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* What Happens After a WhatsApp Form Is Submitted? */}
              <ScrollReveal variant="fade-up" delay={150}>
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-3xl p-6 sm:p-8">
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-950 tracking-tight mb-4">
                    What Happens After a WhatsApp Form Is Submitted?
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                    When a customer submits a WhatsApp Form, Wapzio processes the payload immediately through configured post-submission actions:
                  </p>
                  <div className="space-y-4">
                    <div className="bg-white p-4.5 rounded-xl border border-slate-200/70 shadow-2xs flex gap-3.5 items-start">
                      <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">1</span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-0.5">Contact Record &amp; Data Storage</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">Form responses are automatically saved to the customer&apos;s contact profile inside the <Link href="/whatsapp-crm" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/40 hover:decoration-emerald-700">WhatsApp CRM</Link> and available for CSV/Excel export.</p>
                      </div>
                    </div>
                    <div className="bg-white p-4.5 rounded-xl border border-slate-200/70 shadow-2xs flex gap-3.5 items-start">
                      <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">2</span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-0.5">Automated Confirmation &amp; Flow Triggering</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">The system delivers an instant confirmation message in chat and can trigger subsequent <Link href="/whatsapp-automation" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/40 hover:decoration-emerald-700">WhatsApp automation</Link> sequences or follow-up steps.</p>
                      </div>
                    </div>
                    <div className="bg-white p-4.5 rounded-xl border border-slate-200/70 shadow-2xs flex gap-3.5 items-start">
                      <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">3</span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-0.5">Team Notification &amp; Webhook Synchronization</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">Submissions can notify agents in the <Link href="/product/shared_team_inbox" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/40 hover:decoration-emerald-700">shared team inbox</Link> or post payload data via outbound webhooks to external databases, CRMs, or Google Sheets.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* ──── SUB-COMPONENTS ──── */}
        <FormsWorkflow workflow={workflow} primaryColor={primaryColor} />

        <FormsCapabilities
          capabilities={capabilities}
          primaryColor={primaryColor}
        />

        <FormsPalette
          componentsSection={componentsSection}
          primaryColor={primaryColor}
        />

        <RelatedPages slug="whatsapp_forms" />

        <FormsFAQs faqs={faqs} primaryColor={primaryColor} />
      </div>
    </ProductLayout>
  );
}
