"use client";

import { ROUTES } from "@/src/constants";
import { useAppSelector } from "@/src/redux/hooks";
import CurrencyValue from "@/src/shared/CurrencyValue";
import { Check, Star, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { PricingPlanProps } from "../../types/landingPage";
import { Button } from "@/src/elements/ui/button";

// How many feature rows a card shows before it collapses the rest into
// "And Many More...".
const MAX_VISIBLE_FEATURES = 8;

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

  // A trial plan is described by its length ("7 Days Trial" / "/ 7 Days") rather
  // than by a recurring cycle, so trial_days drives the copy when it's set.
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
  const { t } = useTranslation();

  // Tracks which cards have their full feature list open (keyed by card index).
  const [expandedCards, setExpandedCards] = useState<Record<number, boolean>>({});

  // Every plan is shown as its own card — the billing-cycle tabs are gone, so a
  // plan is never hidden just because its cycle isn't the selected one.
  const plans: PlanCard[] = (data.plans || [])
    .map((p): PlanCard | null => {
      const planDoc = p._id;
      if (!planDoc) return null;

      const enabled = planDoc.enabled_features || {};

      const features = Object.entries(planDoc.features || {})
        .filter(([key]) => !["_id", "id", "__v"].includes(key))
        .filter(([key, value]) => {
          // Hide anything explicitly toggled off, or zeroed/false in the plan.
          if (key in enabled && !enabled[key]) return false;
          return !(value === 0 || value === "0" || value === false);
        })
        .map(([key, value]) => ({
          key,
          label: t(`plan_features_${key}`, key.replace(/_/g, " ")),
          // Booleans are already conveyed by the tick, so only numbers/strings
          // are worth printing next to the label.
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

  // Exactly one card gets the highlight. Prefer an explicitly featured plan,
  // then a plan literally named "Pro", then the most expensive one.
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
    <section
      id="pricing"
      className="py-[calc(20px+(50-20)*((100vw-320px)/(1920-320)))] bg-gray-50"
    >
      <div className="max-w-[1435px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-[calc(24px+(56-24)*((100vw-320px)/(1920-320)))]">
          <span className="inline-block text-[12px] font-bold text-primary bg-primary/10 px-4 py-1.5 rounded-full mb-4">
            {data.badge || "PRICING"}
          </span>
          <h2 className="text-[calc(20px+(36-20)*((100vw-320px)/(1920-320)))] font-black text-slate-900 mb-[calc(14px+(24-14)*((100vw-320px)/(1920-320)))] leading-tight">
            {data.title || "Simple, Transparent Pricing"}
          </h2>
          <p className="text-[17px] text-slate-600 leading-relaxed">
            {data.description ||
              "Choose the perfect plan for your business size and needs."}
          </p>
        </div>

        {plans.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-400 font-semibold text-base">
              No plans available right now.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center items-stretch gap-6 lg:gap-8">
            {plans.map((plan, idx) => {
              const isFeatured = idx === highlightedIndex;
              const isExpanded = !!expandedCards[idx];
              const visibleFeatures = isExpanded
                ? plan.features
                : plan.features.slice(0, MAX_VISIBLE_FEATURES);
              const hiddenCount = plan.features.length - visibleFeatures.length;

              return (
                <div
                  key={plan.id || idx}
                  className={`relative flex w-full max-w-[380px] flex-col rounded-2xl border p-6 sm:p-8 transition-all duration-200 ${
                    isFeatured
                      ? "border-primary/40 bg-emerald-50/60 shadow-xl shadow-emerald-100"
                      : "border-slate-200 bg-white shadow-sm hover:shadow-lg"
                  }`}
                >
                  {isFeatured && (
                    <span className="absolute -top-3 right-6 inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-300 px-3 py-1 text-[11px] font-black text-slate-700 shadow-sm">
                      <Star size={11} className="fill-amber-400 text-amber-400" />
                      Most Popular
                    </span>
                  )}

                  {/* Plan icon */}
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                      isFeatured ? "bg-primary/15 text-primary" : "bg-slate-100 text-primary"
                    }`}
                  >
                    <UserRound size={20} />
                  </span>

                  {/* Name + billing cycle */}
                  <h3 className="mt-5 text-xl font-black text-slate-900">{plan.name}</h3>
                  {plan.cycleLabel && (
                    <p className="mt-1 text-sm font-bold text-primary">{plan.cycleLabel}</p>
                  )}

                  {/* Price */}
                  <div className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <CurrencyValue
                      amount={plan.price}
                      fromCode={plan.currencyCode}
                      className="text-[calc(24px+(32-24)*((100vw-320px)/(1920-320)))] font-black text-slate-900 leading-none"
                      fallbackSymbol={plan.isInr ? "₹" : "$"}
                      decimals={0}
                    />
                    <span className="text-sm font-semibold text-slate-500">
                      {plan.isInr && plan.price > 0 ? "+ GST " : ""}
                      {plan.priceSuffix}
                    </span>
                  </div>

                  <p className="mt-2 text-xs font-semibold text-slate-400">
                    No Contract. Cancel Anytime
                  </p>

                  <div className="my-6 border-t border-dashed border-slate-200" />

                  {/* Features */}
                  <ul className="flex flex-1 flex-col gap-3">
                    {visibleFeatures.map((feature) => (
                      <li key={feature.key} className="flex items-start gap-2.5">
                        <Check
                          size={16}
                          strokeWidth={3}
                          className="mt-0.5 shrink-0 text-primary"
                        />
                        <span className="text-sm font-semibold capitalize text-slate-600">
                          {feature.label}
                          {feature.value !== null && (
                            <span className="ml-1 font-black text-slate-800">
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
                            size={16}
                            strokeWidth={3}
                            className="mt-0.5 shrink-0 text-primary"
                          />
                          <span className="text-sm font-semibold text-slate-600 hover:text-primary">
                            And Many More...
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
                          className="cursor-pointer pl-6 text-sm font-bold text-primary hover:text-primary/80"
                        >
                          View Less
                        </Button>
                      </li>
                    )}
                  </ul>

                  {/* CTA */}
                  <Button
                    variant="unstyled"
                    type="button"
                    onClick={handleChoosePlan}
                    className={`mt-8 w-full cursor-pointer rounded-lg py-3 text-sm font-extrabold transition-all ${
                      isFeatured
                        ? "bg-primary text-white shadow-md shadow-primary/25 hover:bg-primary/90"
                        : "border border-primary/40 bg-white text-primary hover:bg-primary/5"
                    }`}
                  >
                    {plan.price > 0 ? "Get Started" : `Start ${plan.name}`}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default PricingPlan;
