"use client";

import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { useGetLandingPageQuery } from "@/src/redux/api/landingPageApi";
import { useAppSelector } from "@/src/redux/hooks";
import CurrencyValue from "@/src/shared/CurrencyValue";
import { Check, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { PlanPopulated, PricingSection } from "../../types/landingPage";
import CurrencyDropdown from "../layouts/CurrencyDropdown";

const META_PRICING_URL = "https://developers.facebook.com/docs/whatsapp/pricing";

// plan.billing_cycle is free text from the admin panel, so collapse its spellings
// onto one key per tab. Free and trial plans aren't tied to a cycle and are shown
// on every tab instead of getting one of their own.
const CYCLE_ALIASES: Record<string, string> = {
  month: "monthly",
  monthly: "monthly",
  quarter: "quarterly",
  quarterly: "quarterly",
  year: "yearly",
  yearly: "yearly",
  annual: "yearly",
  annually: "yearly",
  "one time": "lifetime",
  lifetime: "lifetime",
};

const CYCLE_META: Record<string, { label: string; suffix: string; months?: number }> = {
  monthly: { label: "Monthly", suffix: "/month", months: 1 },
  quarterly: { label: "Quarterly", suffix: "/quarter", months: 3 },
  yearly: { label: "Yearly", suffix: "/year", months: 12 },
  lifetime: { label: "Lifetime", suffix: "one time" },
};

const CYCLE_ORDER = ["monthly", "quarterly", "yearly", "lifetime"];

const prettify = (value: string) =>
  value
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();

const normalizeCycle = (raw: string) => {
  const cycle = (raw || "").toLowerCase().replace(/[_-]/g, " ").trim();
  if (cycle.includes("trial") || cycle === "free") return "free";
  return CYCLE_ALIASES[cycle] ?? cycle;
};

const cycleMeta = (cycle: string) =>
  CYCLE_META[cycle] ?? { label: prettify(cycle), suffix: cycle ? `/${cycle}` : "" };

// Same rule as the landing cards: a feature that is switched off, false or zero
// is not part of the plan. Anything else with a value shows that value.
const featureCell = (plan: PlanPopulated, key: string): { included: boolean; value: string | null } => {
  const enabled = plan.enabled_features || {};
  const value = plan.features?.[key];
  if (!(key in (plan.features || {}))) return { included: false, value: null };
  if (key in enabled && !enabled[key]) return { included: false, value: null };
  if (value === 0 || value === "0" || value === false) return { included: false, value: null };
  return { included: true, value: typeof value === "boolean" || value == null ? null : String(value) };
};

const PricingPage = ({ initialData }: { initialData?: PricingSection }) => {
  const router = useRouter();
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const { data: landingData } = useGetLandingPageQuery();

  const section: PricingSection | undefined = landingData?.data?.pricing_section ?? initialData;

  const allPlans = useMemo(
    () =>
      (section?.plans || [])
        .map((p) => p._id)
        .filter((p): p is PlanPopulated => !!p?.name)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.price - b.price),
    [section]
  );

  const freePlans = allPlans.filter((p) => normalizeCycle(p.billing_cycle) === "free");
  const cycles = useMemo(() => {
    const found = Array.from(new Set(allPlans.map((p) => normalizeCycle(p.billing_cycle)).filter((c) => c !== "free")));
    return found.sort((a, b) => {
      const ai = CYCLE_ORDER.indexOf(a);
      const bi = CYCLE_ORDER.indexOf(b);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });
  }, [allPlans]);

  const [selectedCycle, setSelectedCycle] = useState<string | null>(null);
  const activeCycle = selectedCycle && cycles.includes(selectedCycle) ? selectedCycle : cycles[0] ?? "free";

  const plans =
    activeCycle === "free"
      ? freePlans
      : [...freePlans, ...allPlans.filter((p) => normalizeCycle(p.billing_cycle) === activeCycle)];

  // "Save X%" on a longer cycle, measured against the monthly plan of the same name.
  const savingsFor = (cycle: string) => {
    const months = CYCLE_META[cycle]?.months;
    if (!months || months === 1) return 0;
    let best = 0;
    allPlans
      .filter((p) => normalizeCycle(p.billing_cycle) === cycle)
      .forEach((plan) => {
        const monthly = allPlans.find(
          (m) => normalizeCycle(m.billing_cycle) === "monthly" && m.name.trim().toLowerCase() === plan.name.trim().toLowerCase()
        );
        if (!monthly || monthly.price <= 0) return;
        best = Math.max(best, 1 - plan.price / (monthly.price * months));
      });
    return Math.round(best * 100);
  };

  let highlightedIndex = -1;
  const featured = plans.filter((p) => p.is_featured);
  if (featured.length === 1) {
    highlightedIndex = plans.indexOf(featured[0]);
  } else if (plans.length > 1) {
    const proIdx = plans.findIndex((p) => p.name?.toLowerCase().includes("pro"));
    highlightedIndex =
      proIdx !== -1 ? proIdx : plans.reduce((best, p, i) => (p.price > plans[best].price ? i : best), 0);
  }

  // Union of every visible plan's feature keys, in the order they first appear.
  const featureKeys = Array.from(
    new Set(plans.flatMap((p) => Object.keys(p.features || {}).filter((k) => !["_id", "id", "__v"].includes(k))))
  ).filter((key) => plans.some((p) => featureCell(p, key).included));

  const handleChoosePlan = () => {
    if (isAuthenticated) {
      router.push(user?.role === "agent" ? ROUTES.WAChat : ROUTES.BillingPlans);
    } else {
      router.push(ROUTES.Login);
    }
  };

  const buyNowRow = (label: string) => (
    <tr className="border-t border-slate-200">
      <th scope="row" className="sticky left-0 z-10 bg-white px-4 py-3 text-left text-sm font-semibold text-slate-900">
        {label}
      </th>
      {plans.map((plan, idx) => (
        <td key={plan._id || idx} className={`px-3 py-3 ${idx === highlightedIndex ? "bg-emerald-50/60" : ""}`}>
          <Button
            variant="unstyled"
            type="button"
            onClick={handleChoosePlan}
            className="w-full cursor-pointer rounded-lg bg-emerald-600 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700"
          >
            {plan.price > 0 ? "Buy Now" : "Start Free"}
          </Button>
        </td>
      ))}
    </tr>
  );

  return (
    <section id="pricing" className="flex-1 w-full pt-28 pb-20 sm:pt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="text-center max-w-3xl mx-auto">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Pricing Plan</p>
          <h1 className="mt-3 text-4xl sm:text-5xl font-black tracking-tight text-slate-900">
            Simple and transparent pricing.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600">
            Affordable platform fee +{" "}
            <a
              href={META_PRICING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="italic text-emerald-700 hover:underline"
            >
              WhatsApp conversation charges by Meta.
            </a>
          </p>
          <p className="mt-4 text-sm sm:text-base font-semibold">
            <Link href={ROUTES.PublicGuides} className="text-emerald-700 hover:underline">
              Documentation
            </Link>
            <span className="mx-2 text-slate-400">|</span>
            <Link href={ROUTES.FreeToolsPricingCalculator} className="text-emerald-700 hover:underline">
              Pricing Calculator
            </Link>
          </p>
        </div>

        {/* Cycle tabs + currency */}
        <div className="mt-12 flex flex-col-reverse items-center gap-4 sm:flex-row sm:justify-center sm:relative">
          {cycles.length > 1 && (
            <div className="inline-flex max-w-full overflow-x-auto rounded-full border border-slate-200 bg-white p-1 shadow-sm">
              {cycles.map((cycle) => {
                const isActive = cycle === activeCycle;
                const savings = savingsFor(cycle);
                return (
                  <Button
                    key={cycle}
                    variant="unstyled"
                    type="button"
                    onClick={() => setSelectedCycle(cycle)}
                    className={`cursor-pointer whitespace-nowrap rounded-full px-5 sm:px-8 py-2.5 text-sm sm:text-base font-semibold transition-colors ${
                      isActive ? "bg-emerald-600 text-white shadow" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {cycleMeta(cycle).label}
                    {savings > 0 && ` (Save ${savings}%)`}
                  </Button>
                );
              })}
            </div>
          )}
          <div className="sm:absolute sm:right-0 rounded-lg border border-slate-200 bg-white">
            <CurrencyDropdown />
          </div>
        </div>

        {/* Comparison table */}
        <div className="mt-8">
          {plans.length === 0 ? (
            <p className="py-16 text-center font-semibold text-slate-500">No plans available right now.</p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="sticky left-0 z-10 w-48 bg-white px-4 py-5 text-left text-sm font-semibold text-slate-900">
                      Features
                    </th>
                    {plans.map((plan, idx) => (
                      <th
                        key={plan._id || idx}
                        scope="col"
                        className={`min-w-[160px] border-l border-slate-200! px-3 py-5 text-center align-bottom ${
                          idx === highlightedIndex ? "bg-emerald-50/60" : "bg-white"
                        }`}
                      >
                        {idx === highlightedIndex && (
                          <span className="mb-1.5 inline-block rounded-md bg-orange-500 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                            Popular
                          </span>
                        )}
                        <span className="block text-base font-bold text-slate-900">{plan.name}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-slate-200">
                    <th scope="row" className="sticky left-0 z-10 bg-white px-4 py-4 text-left text-sm font-semibold text-slate-900">
                      Price
                    </th>
                    {plans.map((plan, idx) => {
                      const currencyCode = (plan.currency?.code || plan.currency || "").toString();
                      const isInr = currencyCode.toUpperCase() === "INR";
                      const cycle = normalizeCycle(plan.billing_cycle);
                      const suffix =
                        cycle === "free"
                          ? plan.trial_days
                            ? `/${plan.trial_days} ${plan.trial_days === 1 ? "day" : "days"}`
                            : ""
                          : cycleMeta(cycle).suffix;
                      return (
                        <td
                          key={plan._id || idx}
                          className={`border-l border-slate-200 px-3 py-4 text-center ${idx === highlightedIndex ? "bg-emerald-50/60" : ""}`}
                        >
                          <CurrencyValue
                            amount={plan.price || 0}
                            fromCode={currencyCode}
                            className="text-xl font-black text-slate-900"
                            fallbackSymbol={isInr ? "₹" : "$"}
                            decimals={0}
                          />
                          <span className="ml-1 text-xs text-slate-500">{suffix}</span>
                          {isInr && plan.price > 0 && <span className="block text-[11px] text-slate-400">+ GST</span>}
                        </td>
                      );
                    })}
                  </tr>

                  {buyNowRow("Buy Now")}

                  {featureKeys.map((key) => (
                    <tr key={key} className="border-t border-slate-200 bg-white even:bg-slate-50">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 bg-inherit px-4 py-3 text-left text-sm font-medium capitalize text-slate-700"
                      >
                        {t(`plan_features_${key}`, key.replace(/_/g, " "))}
                      </th>
                      {plans.map((plan, idx) => {
                        const cell = featureCell(plan, key);
                        return (
                          <td
                            key={plan._id || idx}
                            className={`border-l border-slate-200 px-3 py-3 text-center ${idx === highlightedIndex ? "bg-emerald-50/60" : ""}`}
                          >
                            {!cell.included ? (
                              <X size={16} className="mx-auto text-slate-300" aria-label="Not included" />
                            ) : cell.value !== null ? (
                              <span className="font-semibold text-slate-900">{cell.value}</span>
                            ) : (
                              <Check size={17} strokeWidth={3} className="mx-auto text-emerald-600" aria-label="Included" />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}

                  {featureKeys.length > 6 && buyNowRow("")}
                </tbody>
              </table>
            </div>
          )}

          <p className="mt-6 text-center text-xs text-slate-500">
            No contract · Cancel anytime. Prices exclude taxes and WhatsApp conversation charges billed by Meta.
          </p>
        </div>
      </div>
    </section>
  );
};

export default PricingPage;
