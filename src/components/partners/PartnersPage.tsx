"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Clock,
  Layers,
  Receipt,
  FileText,
  Lock,
  ArrowUpRight,
  HelpCircle,
  ChevronDown,
  Shield,
  UserPlus,
  Link2,
  Wallet,
  Check,
} from "lucide-react";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
import TrustpilotReviewCollector from "@/src/components/landing/TrustpilotReviewCollector";
import GoogleReviewCollector from "@/src/components/landing/GoogleReviewCollector";
import { ROUTES } from "@/src/constants";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Who can become a partner?",
    answer:
      "Freelancers, digital marketing agencies, web designers, social-media consultants, and anyone who works with creators or small businesses. You don’t need to be a customer first.",
  },
  {
    question: "How much can I earn?",
    answer:
      "You earn a recurring percentage of every plan your customers buy — including all monthly and annual renewals, plan upgrades, and recurring add-ons for as long as your referred customer stays on a paid plan.",
  },
  {
    question: "How do I track my sales?",
    answer:
      "Once approved, you get live access to your dedicated partner portal where you can see your clicks, registered customers, active paying workspaces, and earnings the moment a payment clears.",
  },
  {
    question: "When do I get paid?",
    answer:
      "Commissions start as Pending, become Approved once the standard 14-day refund window has passed, and are then paid out monthly directly to your registered UPI ID or Indian bank account.",
  },
  {
    question: "Do I need a GSTIN?",
    answer:
      "No. Individuals and freelancers can join with just their PAN and UPI ID. If your agency is GST-registered, you can submit tax invoices in the portal to receive your commission plus applicable GST.",
  },
];

export default function PartnersPage() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div className="overflow-x-hidden bg-white text-slate-900 selection:bg-emerald-500 selection:text-white font-sans">
      <Header />

      <main className="min-h-screen">
        {/* ════════════════ CENTERED HERO SECTION (WAPZIO THEME) ════════════════ */}
        <section className="relative bg-[#f8f9fb] text-slate-900 pt-24 sm:pt-28 lg:pt-32 pb-12 sm:pb-14 px-4 sm:px-6 lg:px-8 text-center border-b border-slate-200/80">
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-emerald-400/10 rounded-full blur-[120px] pointer-events-none" />

          <div className="max-w-4xl mx-auto flex flex-col items-center relative z-10">
            
            {/* Top Pill Badge: Wapzio Emerald Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100/70 border border-emerald-200/90 text-emerald-950 text-xs sm:text-[13px] font-black uppercase tracking-wider mb-5 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>PARTNER PROGRAM</span>
            </div>

            {/* Main Centered Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-slate-950 tracking-tight leading-[1.08] mb-4 uppercase">
              Sell Wapzio.
              <br />
              <span className="text-emerald-700">
                Earn on every sale.
              </span>
            </h1>

            {/* Subtitle Description */}
            <p className="text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed font-normal mb-6 sm:mb-8">
              Join our reseller &amp; affiliate program. Share your personal link with creators and businesses, and earn a percentage of every plan they buy — including renewals.
            </p>

            {/* Centered CTA Buttons (Wapzio Emerald Pill & Outlined Button) */}
            <div className="flex flex-row items-center justify-center gap-3 sm:gap-4 flex-wrap">
              <Link
                href={ROUTES.SignUp}
                className="inline-flex items-center justify-center gap-2 px-8 sm:px-9 py-3.5 sm:py-4 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-base sm:text-lg shadow-lg shadow-emerald-700/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Apply now</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </Link>

              <Link
                href={ROUTES.PartnerLogin}
                className="inline-flex items-center justify-center px-8 sm:px-9 py-3.5 sm:py-4 rounded-full bg-white hover:bg-slate-50 text-slate-900 border-2 border-slate-200 hover:border-slate-300 font-bold text-base sm:text-lg shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Partner login</span>
              </Link>
            </div>

            {/* Trust & Review Badges */}
            <div className="mt-6 flex flex-wrap justify-center items-center gap-3 w-full">
              <TrustpilotReviewCollector className="w-fit" />
              <GoogleReviewCollector className="w-fit" />
            </div>

          </div>
        </section>

        {/* ════════════════ 3-STEP CARDS SECTION (WAPZIO THEME) ════════════════ */}
        <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-10 xl:px-16 max-w-[1440px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
            
            {/* Step 1 Card */}
            <div className="group relative flex flex-col justify-between bg-white rounded-[32px] p-7 sm:p-8 border border-slate-200 shadow-sm hover:shadow-2xl hover:shadow-emerald-950/10 hover:border-emerald-400 hover:-translate-y-1.5 transition-all duration-300 h-full overflow-hidden">
              <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/15 transition-all duration-500 pointer-events-none" />
              
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-md shadow-emerald-700/20">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider group-hover:bg-emerald-50 group-hover:text-emerald-700 transition-colors">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    STEP 1
                  </span>
                </div>

                <h3 className="text-2xl font-black text-slate-950 uppercase tracking-tight mb-3">
                  Apply
                </h3>

                <p className="text-slate-600 text-sm sm:text-[15px] leading-relaxed mb-6">
                  Tell us about yourself and how you plan to sell. Our team reviews every application by hand.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Fast 48-hour onboarding review</span>
              </div>
            </div>

            {/* Step 2 Card */}
            <div className="group relative flex flex-col justify-between bg-white rounded-[32px] p-7 sm:p-8 border border-slate-200 shadow-sm hover:shadow-2xl hover:shadow-emerald-950/10 hover:border-emerald-400 hover:-translate-y-1.5 transition-all duration-300 h-full overflow-hidden">
              <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/15 transition-all duration-500 pointer-events-none" />
              
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-md shadow-emerald-700/20">
                    <Link2 className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider group-hover:bg-emerald-50 group-hover:text-emerald-700 transition-colors">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    STEP 2
                  </span>
                </div>

                <h3 className="text-2xl font-black text-slate-950 uppercase tracking-tight mb-3">
                  Share your link
                </h3>

                <p className="text-slate-600 text-sm sm:text-[15px] leading-relaxed mb-6">
                  Once approved you get a personal referral link. Anyone who signs up through it becomes your customer.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>60-day cookie window tracking</span>
              </div>
            </div>

            {/* Step 3 Card */}
            <div className="group relative flex flex-col justify-between bg-white rounded-[32px] p-7 sm:p-8 border border-slate-200 shadow-sm hover:shadow-2xl hover:shadow-emerald-950/10 hover:border-emerald-400 hover:-translate-y-1.5 transition-all duration-300 h-full overflow-hidden">
              <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/15 transition-all duration-500 pointer-events-none" />
              
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-md shadow-emerald-700/20">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider group-hover:bg-emerald-50 group-hover:text-emerald-700 transition-colors">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    STEP 3
                  </span>
                </div>

                <h3 className="text-2xl font-black text-slate-950 uppercase tracking-tight mb-3">
                  Earn on every sale
                </h3>

                <p className="text-slate-600 text-sm sm:text-[15px] leading-relaxed mb-6">
                  You earn a percentage of every plan your customers buy — tracked live in your partner portal.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Direct monthly UPI &amp; bank payouts</span>
              </div>
            </div>

          </div>
        </section>

        {/* ════════════════ WHY PARTNER WITH WAPZIO ════════════════ */}
        <section className="py-12 sm:py-16 lg:py-20 bg-[#f8f9fb] border-y border-slate-200/80">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            
            <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
              <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/60 mb-3">
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                  PARTNER PERKS &amp; ADVANTAGES
                </span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight uppercase leading-tight mb-3">
                Why partner with Wapzio
              </h2>
              <p className="text-slate-500 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
                Built to give marketing agencies, software consultants, and affiliates the most transparent and rewarding recurring partner experience.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              
              {/* Feature 1 */}
              <div className="bg-white rounded-[28px] p-7 border border-slate-200 hover:border-emerald-500 hover:shadow-xl hover:shadow-emerald-950/10 transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center mb-6 shadow-md shadow-emerald-700/20">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-950 mb-2">Recurring commission</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Earn on renewals too, not just the first purchase, for as long as your customer stays on a paid plan.
                  </p>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="bg-white rounded-[28px] p-7 border border-slate-200 hover:border-emerald-500 hover:shadow-xl hover:shadow-emerald-950/10 transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-teal-700 text-white flex items-center justify-center mb-6 shadow-md shadow-teal-700/20">
                    <Layers className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-950 mb-2">Live partner portal</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    See your customers, sales count and earnings the moment a payment clears.
                  </p>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="bg-white rounded-[28px] p-7 border border-slate-200 hover:border-emerald-500 hover:shadow-xl hover:shadow-emerald-950/10 transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center mb-6 shadow-md shadow-emerald-700/20">
                    <Receipt className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-950 mb-2">Transparent maths</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Commission is calculated on the taxable value of each sale — the same figure printed on the customer’s invoice.
                  </p>
                </div>
              </div>

              {/* Feature 4 */}
              <div className="bg-white rounded-[28px] p-7 border border-slate-200 hover:border-emerald-500 hover:shadow-xl hover:shadow-emerald-950/10 transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-teal-700 text-white flex items-center justify-center mb-6 shadow-md shadow-teal-700/20">
                    <Clock className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-950 mb-2">Your customers stay yours</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    A signup is credited to the first partner link used, and your link keeps counting in that browser for up to 60 days after the click.
                  </p>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ════════════════ PROGRAM TERMS ════════════════ */}
        <section id="partner-terms" className="py-12 sm:py-16 lg:py-20 bg-white scroll-mt-12">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            
            <div className="flex items-center gap-3 mb-6">
              <FileText className="w-7 h-7 text-emerald-700" />
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 uppercase tracking-tight">
                Program terms
              </h2>
            </div>

            <div className="bg-[#f8f9fb] rounded-[32px] border border-slate-200 p-6 sm:p-10 space-y-5 text-sm sm:text-base text-slate-700 leading-relaxed shadow-sm">
              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Commission Calculation Basis:</strong> Commission is calculated as a percentage of the net taxable value of each plan payment (the invoice amount excluding GST and third-party Meta conversation fees). Your commission rate tier is confirmed upon partner approval.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Recurring Lifetime Earnings:</strong> You earn commission on all recurring subscription renewals, plan upgrades, and recurring add-ons for as long as your referred customer maintains an active paid workspace with Wapzio.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>60-Day Cookie Attribution:</strong> A customer is credited to your partner account when they create a new workspace within 60 days of clicking your link. Clearing browser cookies or switching devices can end the attribution window early. Accounts that already exist prior to clicking are not re-attributed.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Approval Cycle &amp; Clearance:</strong> Commissions start as Pending upon transaction and become Approved once the standard 14-day refund and cancellation window has passed.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Monthly Payout Schedule:</strong> Approved commissions are disbursed on the 10th of every calendar month directly to your registered Indian UPI ID or verified bank account via IMPS/NEFT.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Minimum Payout Threshold:</strong> Payouts are executed once your approved balance reaches ₹1,000. Balances below this threshold roll over automatically to the subsequent payout cycle.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Refunds &amp; Chargebacks:</strong> Commissions on refunded, cancelled, disputed, or fraudulent transactions are automatically adjusted or deducted from your accrued balance.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>No Self-Referrals:</strong> You cannot earn commission on your own account, sister entities, or personal subscriptions. The program is strictly intended for referring external third-party clients and businesses.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Search Advertising &amp; Trademark Protection:</strong> Bidding on trademarked brand keywords (such as &ldquo;Wapzio&rdquo;, &ldquo;Wapzio API&rdquo;, &ldquo;Wapzio CRM&rdquo;) on Google Ads, Bing, Meta Ads, or other search advertising platforms is strictly prohibited and results in immediate termination and forfeiture of pending earnings.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Anti-Spam &amp; Compliance Standards:</strong> Partners must adhere to ethical marketing practices. Sending unsolicited bulk spam, scraping contact databases, or making misleading claims regarding Meta API approvals is prohibited.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Domain Squatting &amp; Impersonation:</strong> Registering domains containing &ldquo;wapzio&rdquo; (e.g., wapzio-coupon.com, wapziodiscount.in) or creating social media accounts and ad channels that impersonate official Wapzio company channels is strictly prohibited.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Brand Asset Usage &amp; Marketing Collateral:</strong> Partners may use official Wapzio logos, product badges, and approved screenshots provided in the partner portal. Modifying brand assets, creating misleading discount banners, or misrepresenting product capabilities is not permitted.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Custom Enterprise &amp; Agency Deals:</strong> For bespoke enterprise contracts, dedicated private cloud deployments, or custom-scoped onboarding deals, commissions are evaluated on a case-by-case basis and confirmed in writing prior to invoice closing.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Meta Platform &amp; WhatsApp Policy Compliance:</strong> Referred clients must strictly adhere to the official WhatsApp Business Solution Policies and Meta Commerce Policies. Wapzio accounts suspended by Meta for policy violations or unauthorized broadcast spam do not generate active commission.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Active Partner Status:</strong> Partner accounts must maintain at least one valid referral activity or lead generation every 12 months to remain in active standing. Inactive accounts may be placed on hold upon prior notice.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Tax &amp; Regulatory Compliance:</strong> Payouts are subject to applicable Indian tax provisions, including TDS under the Income Tax Act. GST-registered entities must provide a valid GSTIN invoice for GST disbursements.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Program Modifications &amp; Rate Policy Continuity:</strong> We may revise commission tiers or program terms from time to time with reasonable advance notice. Any tier adjustments apply to future referred sales only and will never decrease commissions already earned.
                </p>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Termination &amp; Good-Faith Settlement:</strong> Either party may terminate partner participation at any time with written notice. In good-faith termination, all legitimately accrued approved balances exceeding the minimum threshold will be settled on the subsequent regular payout cycle.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* ════════════════ FREQUENTLY ASKED QUESTIONS ════════════════ */}
        <section id="faq" className="py-12 sm:py-16 lg:py-20 bg-[#f8f9fb] border-t border-slate-200/80 scroll-mt-12">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            
            <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-100/70 border border-emerald-200/80 text-emerald-900 text-xs font-bold uppercase tracking-wider mb-3 shadow-2xs">
                <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>FREQUENTLY ASKED QUESTIONS</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight uppercase leading-[1.08] mb-3">
                Partner FAQs
              </h2>
              <p className="text-slate-500 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto font-normal">
                Everything you need to know about the Wapzio partner program.
              </p>
            </div>

            <div className="max-w-4xl mx-auto space-y-4">
              {FAQ_ITEMS.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={index}
                    className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                      isOpen
                        ? "bg-white border-emerald-500 shadow-sm"
                        : "bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="w-full px-6 sm:px-8 py-5 sm:py-6 flex items-center justify-between text-left gap-4 cursor-pointer"
                      aria-expanded={isOpen}
                    >
                      <span className="text-base sm:text-lg font-bold text-slate-950">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-emerald-600" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 sm:px-8 pb-6 pt-1 text-slate-600 text-sm sm:text-base leading-relaxed border-t border-slate-100">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

          </div>
        </section>

        {/* ════════════════ BOTTOM CONVERSION CTA BANNER (WAPZIO EMERALD GRADIENT) ════════════════ */}
        <section className="py-20 bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] text-white text-center relative overflow-hidden">
          {/* Background Grid Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:36px_36px] pointer-events-none" />
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight mb-4">
              Sell Wapzio. Earn on every sale.
            </h2>
            <p className="text-emerald-100 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
              Join our reseller &amp; affiliate program. Share your link with creators and businesses, and earn a percentage of every plan they buy.
            </p>
            <div className="flex flex-row items-center justify-center gap-4 flex-wrap">
              <Link
                href={ROUTES.SignUp}
                className="inline-flex items-center justify-center gap-2 px-9 py-4 rounded-full bg-white text-emerald-950 hover:bg-slate-100 font-extrabold text-base shadow-xl transition-all hover:scale-[1.02]"
              >
                <span>Apply now</span>
                <ArrowRight className="w-4 h-4 text-emerald-700" />
              </Link>
              <Link
                href={ROUTES.PartnerLogin}
                className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-black/30 hover:bg-black/40 text-white font-bold text-base border border-white/20 transition-all"
              >
                <span>Partner login</span>
              </Link>
            </div>
          </div>
        </section>

      </main>

      <LandingFooter />
    </div>
  );
}
