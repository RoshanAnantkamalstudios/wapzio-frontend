"use client";

import { ROUTES } from "@/src/constants";
import { useAppSelector } from "@/src/redux/hooks";
import CurrencyValue from "@/src/shared/CurrencyValue";
import { Check, Star, UserRound, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { PricingPlanProps } from "../../types/landingPage";
import { Button } from "@/src/elements/ui/button";
import ScrollReveal from "./ScrollReveal";
import TrustpilotReviewCollector from "./TrustpilotReviewCollector";
import GoogleReviewCollector from "./GoogleReviewCollector";

// How many feature rows a card shows before it collapses the rest into
// "And Many More...".
const MAX_VISIBLE_FEATURES = 6;

// Billing cycles come from the plan documents (plan.billing_cycle). Anything not
// listed here falls back to a prettified version of the raw cycle string.
const CYCLE_META: Record<string, { label: string; suffix: string }> = {
  monthly: { label: "Monthly Plan", suffix: "/ Month" },
  month: { label: "Monthly Plan", suffix: "/ Month" },
  quarterly: { label: "Quarterly Plan", suffix: "/ Quarter" },
  yearly: { label: "Yearly Plan", suffix: "/ Year" },
  year: { label: "Yearly Plan", suffix: "/ Year" },
  lifetime: { label: "One Time", suffix: "One Time" },
  "one time": { label: "One Time", suffix: "One Time" },
  "free trial": { label: "Free Trial", suffix: "" },
  trial: { label: "Free Trial", suffix: "" },
  free: { label: "Free Plan", suffix: "" },
};

interface PlanFeature {
  key: string;
  label: string;
  value: string | number | null;
}

interface PlanCard {
  id?: string;
  name: string;
  price: number;
  currencyCode: string;
  isInr: boolean;
  cycleLabel: string;
  priceSuffix: string;
  features: PlanFeature[];
  is_featured: boolean;
}

const prettifyCycle = (cycle: string) =>
  cycle
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();

const getCycleMeta = (rawCycle: string, trialDays = 0) => {
  const cycle = (rawCycle || "").toLowerCase().trim();

  const isTrial = cycle.includes("trial") || cycle === "free";
  if (isTrial && trialDays > 0) {
    const unit = trialDays === 1 ? "Day" : "Days";
    return {
      label: `${trialDays} ${unit} Trial`,
      suffix: `/ ${trialDays} ${unit}`,
    };
  }

  if (CYCLE_META[cycle]) return CYCLE_META[cycle];
  const pretty = prettifyCycle(cycle);
  return { label: pretty ? `${pretty} Plan` : "", suffix: pretty ? `/ ${pretty}` : "" };
};

const PricingPlan: React.FC<PricingPlanProps> = ({ data }) => {
  const router = useRouter();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const { setting } = useAppSelector((state) => state.setting);
  const { t } = useTranslation();

  // Tracks which cards have their full feature list open (keyed by card index).
  const [expandedCards, setExpandedCards] = useState<Record<number, boolean>>({});

  const plans: PlanCard[] = (data.plans || [])
    .map((p): PlanCard | null => {
      const planDoc = p._id;
      if (!planDoc) return null;

      const enabled = planDoc.enabled_features || {};

      const features = Object.entries(planDoc.features || {})
        .filter(([key]) => !["_id", "id", "__v"].includes(key))
        .filter(([key, value]) => {
          if (key in enabled && !enabled[key]) return false;
          return !(value === 0 || value === "0" || value === false);
        })
        .map(([key, value]) => ({
          key,
          label: t(`plan_features_${key}`, key.replace(/_/g, " ")),
          value: typeof value === "boolean" || value == null ? null : value,
        }));

      const cycleMeta = getCycleMeta(planDoc.billing_cycle, planDoc.trial_days);
      const currencyCode = (planDoc.currency?.code || planDoc.currency || "").toString();

      return {
        id: planDoc._id,
        name: planDoc.name,
        price: planDoc.price || 0,
        currencyCode,
        isInr: currencyCode.toUpperCase() === "INR",
        cycleLabel: cycleMeta.label,
        priceSuffix: cycleMeta.suffix,
        features,
        is_featured: planDoc.is_featured,
      };
    })
    .filter((p): p is PlanCard => p !== null);

  let highlightedIndex = -1;
  const featured = plans.filter((p) => p.is_featured);
  if (featured.length === 1) {
    highlightedIndex = plans.indexOf(featured[0]);
  } else if (plans.length > 1) {
    const proIdx = plans.findIndex((p) => p.name?.toLowerCase().includes("pro"));
    highlightedIndex =
      proIdx !== -1
        ? proIdx
        : plans.reduce((best, p, i) => (p.price > plans[best].price ? i : best), 0);
  }

  const handleChoosePlan = () => {
    if (isAuthenticated) {
      router.push(user?.role === "agent" ? ROUTES.WAChat : ROUTES.BillingPlans);
    } else {
      router.push(ROUTES.Login);
    }
  };

  return (
    <section id="pricing" className="py-8 sm:py-10 lg:py-12 bg-slate-50/70 select-none">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ════════════════ HERO SHOWCASE BANNER CONTAINER ════════════════ */}
        <div className="relative w-full rounded-[28px] sm:rounded-[36px] lg:rounded-[44px] bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] p-6 sm:p-10 lg:p-14 overflow-hidden shadow-2xl shadow-emerald-950/25 border border-emerald-500/30 text-white text-center flex flex-col items-center justify-between">
          
          {/* Subtle Coordinate Grid Overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0f_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0f_1px,transparent_1px)] bg-[size:36px_36px] pointer-events-none" />
          
          {/* Ambient Radial Glows */}
          <div className="absolute -top-24 -left-24 w-80 h-80 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl pointer-events-none" />

          {/* Hand-Drawn Doodle Swirl Loop (Left) */}
          <div className="absolute top-24 left-4 sm:left-10 w-16 sm:w-24 h-16 sm:h-24 opacity-75 pointer-events-none hidden lg:block">
            <svg viewBox="0 0 100 100" fill="none" className="w-full h-full text-white/80">
              <path
                d="M 10 50 C 30 10, 60 10, 50 50 C 40 90, 80 80, 90 40"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </div>

          {/* Hand-Drawn Doodle Arrow (Right) */}
          <div className="absolute top-32 right-8 sm:right-16 w-14 sm:w-20 h-14 sm:h-20 opacity-80 pointer-events-none hidden lg:block">
            <svg viewBox="0 0 100 100" fill="none" className="w-full h-full text-white/90">
              <path
                d="M 20 20 C 50 30, 80 50, 70 80"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="4 4"
                fill="none"
              />
              <path
                d="M 55 78 L 72 82 L 74 65"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Header Content */}
          <ScrollReveal variant="fade-up" duration={800}>
            <div className="relative z-10 max-w-3xl mx-auto space-y-3 pt-2 mb-8 sm:mb-12">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-emerald-200 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                {data?.badge || "TRANSPARENT PRICING"}
              </span>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight uppercase leading-[1.08]">
                {data?.title || "SIMPLIFYING CONVERSATIONS FOR GROWING BUSINESSES"}
              </h2>

              <p className="text-emerald-100/90 text-sm sm:text-base font-normal max-w-xl mx-auto leading-relaxed">
                {data?.description || "Join over 300+ partners and fast-growing businesses already scaling on WhatsApp with Wapzio."}
              </p>
            </div>
          </ScrollReveal>

          {/* ════════════════ REAL FULL PLAN CARDS ════════════════ */}
          <div className="relative z-10 w-full max-w-7xl mx-auto mb-10">

            {plans.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-emerald-200 font-semibold text-base">
                  No plans available right now.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 items-stretch gap-6 lg:gap-6">
                {plans.map((plan, idx) => {
                  const isFeatured = idx === highlightedIndex;
                  const isExpanded = !!expandedCards[idx];
                  const visibleFeatures = isExpanded
                    ? plan.features
                    : plan.features.slice(0, MAX_VISIBLE_FEATURES);
                  const hiddenCount = plan.features.length - visibleFeatures.length;

                  return (
                    <ScrollReveal
                      key={plan.id || idx}
                      variant="card"
                      delay={idx * 120}
                      duration={850}
                      className="flex justify-center w-full"
                    >
                      <div
                        className={`relative flex w-full flex-col rounded-3xl border p-6 sm:p-8 text-left transition-all duration-300 text-[#0f172a] ${
                          isFeatured
                            ? "border-2 border-emerald-400 bg-white shadow-2xl shadow-emerald-950/40 scale-[1.02] z-20"
                            : "border-slate-200 bg-white shadow-xl hover:shadow-2xl hover:scale-[1.01] z-10"
                        }`}
                      >
                        {isFeatured && (
                          <span className="absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full bg-emerald-700 text-white px-3.5 py-1 text-[10px] font-black shadow-md shadow-emerald-900/30 uppercase tracking-wider border border-emerald-500/40">
                            <Star size={11} className="fill-amber-400 text-amber-400" />
                            Most Popular
                          </span>
                        )}

                        {/* Plan Icon */}
                        <span
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${
                            isFeatured ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30" : "bg-slate-100 text-[#0f172a]"
                          }`}
                        >
                          <UserRound size={22} />
                        </span>

                        {/* Plan Name & Billing Cycle */}
                        <h3 className="mt-5 text-2xl font-black text-[#0f172a]">{plan.name}</h3>
                        {plan.cycleLabel && (
                          <p className="mt-1 text-xs font-bold text-emerald-700 uppercase tracking-wider">
                            {plan.cycleLabel}
                          </p>
                        )}

                        {/* Price Display */}
                        <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          <CurrencyValue
                            amount={plan.price}
                            fromCode={plan.currencyCode}
                            className="text-4xl sm:text-5xl font-black text-[#0f172a] leading-none tracking-tight"
                            fallbackSymbol={plan.isInr ? "₹" : "$"}
                            decimals={0}
                          />
                          <span className="text-xs font-semibold text-[#64748b]">
                            {plan.isInr && plan.price > 0 ? "+ GST " : ""}
                            {plan.priceSuffix}
                          </span>
                        </div>

                        <p className="mt-1.5 text-xs font-semibold text-[#64748b]">
                          No Contract · Cancel Anytime
                        </p>

                        <div className="my-5 border-t border-dashed border-slate-200" />

                        {/* Feature Items List with explicit dark high-contrast styling */}
                        <ul className="flex flex-1 flex-col gap-2.5 text-[#0f172a]">
                          {visibleFeatures.map((feature) => (
                            <li key={feature.key} className="flex items-start gap-2.5">
                              <Check
                                size={15}
                                strokeWidth={3}
                                className="mt-0.5 shrink-0 text-emerald-600"
                              />
                              <span className="text-xs sm:text-[13px] font-semibold text-[#334155] leading-snug">
                                {feature.label}
                                {feature.value !== null && (
                                  <span className="ml-1.5 font-black text-[#0f172a]">
                                    {String(feature.value)}
                                  </span>
                                )}
                              </span>
                            </li>
                          ))}

                          {hiddenCount > 0 && (
                            <li>
                              <Button
                                variant="unstyled"
                                type="button"
                                onClick={() =>
                                  setExpandedCards((prev) => ({ ...prev, [idx]: true }))
                                }
                                className="flex items-start gap-2.5 cursor-pointer text-left"
                              >
                                <Check
                                  size={15}
                                  strokeWidth={3}
                                  className="mt-0.5 shrink-0 text-emerald-600"
                                />
                                <span className="text-xs font-bold text-emerald-700 hover:text-emerald-800 underline underline-offset-2">
                                  +{hiddenCount} More Features...
                                </span>
                              </Button>
                            </li>
                          )}

                          {isExpanded && plan.features.length > MAX_VISIBLE_FEATURES && (
                            <li>
                              <Button
                                variant="unstyled"
                                type="button"
                                onClick={() =>
                                  setExpandedCards((prev) => ({ ...prev, [idx]: false }))
                                }
                                className="cursor-pointer pl-6 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                              >
                                View Less
                              </Button>
                            </li>
                          )}
                        </ul>

                        {/* CTA Button */}
                        <Button
                          variant="unstyled"
                          type="button"
                          onClick={handleChoosePlan}
                          className={`mt-6 w-full cursor-pointer rounded-xl py-3 text-sm font-black transition-all duration-200 ${
                            isFeatured
                              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-700 hover:shadow-xl hover:scale-[1.01] active:scale-[0.99]"
                              : "border-2 border-slate-200 bg-white text-[#0f172a] hover:border-emerald-600 hover:text-emerald-700 hover:bg-emerald-50/50"
                          }`}
                        >
                          {plan.price > 0 ? "Get Started" : `Start ${plan.name}`}
                        </Button>
                      </div>
                    </ScrollReveal>
                  );
                })}
              </div>
            )}
          </div>

          {/* Trust & Review Badges directly below the plan cards */}
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 w-full mb-8">
            <TrustpilotReviewCollector className="flex justify-center items-center w-full max-w-xs" />
            <GoogleReviewCollector className="flex justify-center items-center w-full max-w-xs" />
          </div>

          {/* Bottom Trust & Verification Footer */}
          <div className="relative z-10 w-full flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-white/10 text-[10px] text-emerald-100/75">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Official WhatsApp Business Solution Provider · 99.99% Uptime SLA</span>
            </div>

            <div className="flex items-center gap-2 text-emerald-200/80 font-medium">
              <span>Enterprise Grade Security & Compliance</span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

export default PricingPlan;
