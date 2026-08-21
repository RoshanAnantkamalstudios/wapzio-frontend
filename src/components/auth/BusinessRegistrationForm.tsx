/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { ROUTES } from "@/src/constants/route";
import { COUNTRIES } from "@/src/data/Countries";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Skeleton } from "@/src/elements/ui/skeleton";
import { useGetBusinessProfileContextQuery, useGetMyBusinessProfileContextQuery, useSaveBusinessProfileMutation, useSaveMyBusinessProfileMutation } from "@/src/redux/api/authApi";
import { Label } from "@radix-ui/react-label";
import { useFormik } from "formik";
import { Building2, CheckCircle2, Globe, Rocket } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import * as Yup from "yup";
import { AuthControls } from "./common/AuthControls";
import { DynamicLogo } from "./common/DynamicLogo";

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
  "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];

const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-500", "500+"];

const INDUSTRIES = [
  "E-commerce", "Education", "Healthcare", "Real Estate", "Finance & Banking", "Retail", "IT & Software",
  "Marketing Agency", "Travel & Hospitality", "Food & Beverage", "Manufacturing", "Logistics", "Media & Entertainment", "Other",
];

const CURRENCIES = ["USD", "EUR", "GBP", "AED", "SAR", "SGD", "AUD", "CAD", "NZD", "JPY"];

const selectClass =
  "h-11 w-full px-4 bg-(--input-color) dark:bg-(--page-body-bg) border border-(--input-border-color) focus:border-primary rounded-lg text-base text-slate-800 dark:text-white focus:outline-none appearance-none";

const getTimezones = () => {
  let zones: string[] = [];
  try {
    zones = (Intl as any).supportedValuesOf?.("timeZone") || [];
  } catch {
    zones = [];
  }
  if (!zones.length) zones = ["Asia/Calcutta", "UTC", "America/New_York", "Europe/London", "Asia/Dubai", "Asia/Singapore"];

  return zones.map((tz) => {
    let offset = "";
    try {
      const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" }).formatToParts(new Date());
      offset = parts.find((p) => p.type === "timeZoneName")?.value?.replace("GMT", "") || "";
      if (offset && !offset.startsWith("+") && !offset.startsWith("-")) offset = "+00:00";
    } catch {
      offset = "";
    }
    return { value: tz, label: offset ? `${tz} (${offset})` : tz };
  });
};

const BusinessRegistrationSchema = Yup.object({
  companyName: Yup.string().trim().min(2, "Too short").max(120, "Too long").required("Company name is required"),
  companyDescription: Yup.string().trim().max(300, "Too long"),
  country: Yup.string().required("Country is required"),
  state: Yup.string().trim().required("State is required"),
  companySize: Yup.string().required("Company size is required"),
  industry: Yup.string().required("Industry is required"),
  websiteUrl: Yup.string().trim().matches(/^$|^https?:\/\/.+\..+/, "Enter a valid URL starting with http:// or https://"),
  // Both optional. A customer outside India has neither, and an Indian one may
  // not have registered yet — but a mistyped GSTIN is worse than a blank one,
  // because it lands on the invoice the buyer files to claim input credit.
  taxNumber: Yup.string().trim().uppercase().matches(/^$|^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "Enter a valid 15-character GSTIN, e.g. 27ABCDE1234F1Z5"),
  panNumber: Yup.string().trim().uppercase().matches(/^$|^[A-Z]{5}[0-9]{4}[A-Z]$/, "Enter a valid 10-character PAN, e.g. ABCDE1234F"),
  billingCurrency: Yup.string(),
  timezone: Yup.string().required("Timezone is required"),
});

const BusinessRegistrationFormInner = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  // Two modes: token mode (from signup / email reminder link) or logged-in mode (session)
  const tokenCtx = useGetBusinessProfileContextQuery(token, { skip: !token });
  const meCtx = useGetMyBusinessProfileContextQuery(undefined, { skip: !!token });
  const [saveBusinessProfile, { isLoading: isSavingToken }] = useSaveBusinessProfileMutation();
  const [saveMyBusinessProfile, { isLoading: isSavingMe }] = useSaveMyBusinessProfileMutation();

  const context = token ? tokenCtx.data : meCtx.data;
  const isContextLoading = token ? tokenCtx.isLoading : meCtx.isLoading;
  const isContextError = token ? tokenCtx.isError : meCtx.isError;
  const contextError = token ? tokenCtx.error : meCtx.error;
  const isSaving = isSavingToken || isSavingMe;

  const timezones = useMemo(getTimezones, []);

  // No token + not logged in (session call rejected) → nothing to show here
  useEffect(() => {
    if (!token && meCtx.isError) router.push(ROUTES.Login);
  }, [token, meCtx.isError, router]);

  const formik = useFormik({
    initialValues: {
      companyName: "",
      companyDescription: "",
      country: "India",
      state: "",
      companySize: "",
      industry: "",
      websiteUrl: "",
      taxNumber: "",
      panNumber: "",
      billingCurrency: "USD",
      timezone: "Asia/Calcutta",
    },
    validationSchema: BusinessRegistrationSchema,
    onSubmit: async (values) => {
      try {
        const payload = {
          company_name: values.companyName,
          company_description: values.companyDescription || undefined,
          country: values.country,
          state: values.state,
          company_size: values.companySize,
          industry: values.industry,
          website_url: values.websiteUrl || undefined,
          // Sent uppercased because that is how both identifiers are issued and
          // how they must read on an invoice.
          tax_number: values.taxNumber ? values.taxNumber.trim().toUpperCase() : undefined,
          pan_number: values.panNumber ? values.panNumber.trim().toUpperCase() : undefined,
          billing_currency: values.country === "India" ? "INR" : values.billingCurrency,
          timezone: values.timezone,
        };

        const res = token
          ? await saveBusinessProfile({ token, ...payload }).unwrap()
          : await saveMyBusinessProfile(payload).unwrap();

        if (token) {
          toast.success(res.message || t("business_profile_saved", "Business profile saved! Please login to continue."));
          router.push(ROUTES.Login);
        } else {
          // Already logged in — go straight to the workspace (it now exists)
          toast.success(res.message || t("business_profile_saved_logged_in", "Business profile saved!"));
          router.push(ROUTES.Workspace);
        }
      } catch (err: any) {
        toast.error(err?.data?.message || t("business_profile_save_failed", "Failed to save business profile"));
      }
    },
  });

  const isIndia = formik.values.country === "India";

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const countryName = e.target.value;
    formik.setFieldValue("country", countryName);
    formik.setFieldValue("state", "");
    const countryData = COUNTRIES.find((c: any) => c.name === countryName);
    formik.setFieldValue("billingCurrency", countryName === "India" ? "INR" : countryData?.currency && CURRENCIES.includes(countryData.currency) ? countryData.currency : "USD");
    if (countryName === "India") formik.setFieldValue("timezone", "Asia/Calcutta");
  };

  const fieldError = (name: keyof typeof formik.values) =>
    formik.touched[name] && formik.errors[name] ? <p className="text-red-500 text-xs mt-1">{formik.errors[name] as string}</p> : null;

  // Invalid / expired token
  if (token && isContextError) {
    const message = (contextError as any)?.data?.message || t("invalid_profile_link", "This link is invalid or has expired.");
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-100 via-white-50 to-emerald-50 dark:bg-none dark:bg-(--page-body-bg) flex items-center justify-center p-4">
        <AuthControls />
        <div className="bg-white dark:bg-(--card-color) rounded-3xl shadow-2xl p-10 max-w-md w-full text-center space-y-4">
          <DynamicLogo />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t("link_expired", "Link expired")}</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">{message}</p>
          <Button onClick={() => router.push(ROUTES.Login)} className="w-full h-11 bg-primary text-white rounded-lg font-semibold">
            {t("go_to_login", "Go to Login")}
          </Button>
        </div>
      </div>
    );
  }

  // Already completed
  if (context?.completed) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-100 via-white-50 to-emerald-50 dark:bg-none dark:bg-(--page-body-bg) flex items-center justify-center p-4">
        <AuthControls />
        <div className="bg-white dark:bg-(--card-color) rounded-3xl shadow-2xl p-10 max-w-md w-full text-center space-y-4">
          <CheckCircle2 className="w-14 h-14 text-primary mx-auto" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{t("profile_already_completed", "Setup already completed")}</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {token
              ? t("profile_already_completed_desc", "Your business profile is already set up. Please login to continue.")
              : t("profile_already_completed_desc_logged_in", "Your business profile is already set up.")}
          </p>
          <Button onClick={() => router.push(token ? ROUTES.Login : ROUTES.Workspace)} className="w-full h-11 bg-primary text-white rounded-lg font-semibold">
            {token ? t("go_to_login", "Go to Login") : t("go_to_workspace", "Go to Workspace")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-100 via-white-50 to-emerald-50 dark:bg-none dark:bg-(--page-body-bg) flex items-center justify-center p-4 relative overflow-hidden">
      <AuthControls />
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-emerald-200/30 dark:bg-emerald-600/15 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-blue-200/30 dark:bg-blue-600/15 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-2xl">
        <div className="bg-white dark:bg-(--card-color) rounded-3xl shadow-2xl p-6 sm:p-10 my-8">
          <div className="flex items-center gap-3 mb-6">
            <DynamicLogo width={140} height={40} className="h-10 w-auto object-contain" skeletonClassName="h-10 w-32" />
          </div>

          <div className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
              {t("almost_there", "We're almost there!")} <Rocket className="w-7 h-7 text-primary" />
            </h1>
          </div>

          {/* Verified email bar */}
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900 mb-8">
            {isContextLoading ? (
              <Skeleton className="h-5 w-64" />
            ) : (
              <>
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-4.5 h-4.5 text-primary shrink-0" />
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{context?.email}</span>
                  <span className="text-xs text-primary font-semibold shrink-0">{t("connected", "connected")}</span>
                </div>
                {token ? (
                  <Button type="button" onClick={() => router.push(ROUTES.SignUp)} className="bg-transparent hover:bg-transparent p-0 h-auto text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 shrink-0">
                    {t("change", "Change")}
                  </Button>
                ) : null}
              </>
            )}
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t("tell_us_about_yourself", "Tell us a bit about yourself")}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{t("business_details_desc", "Please fill in the following details to help us customize your experience.")}</p>
          </div>

          <form onSubmit={formik.handleSubmit} className="space-y-5">
            <div className="space-y-2 flex flex-col">
              <Label htmlFor="companyName" className="text-sm font-medium text-slate-700 dark:text-slate-300">{t("company_name", "Company Name")} *</Label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input id="companyName" name="companyName" placeholder={t("company_name_placeholder", "e.g. Acme Traders")} value={formik.values.companyName} onChange={formik.handleChange} onBlur={formik.handleBlur} className="pl-12 h-11 bg-(--input-color) dark:bg-(--page-body-bg) border border-(--input-border-color) focus:border-primary rounded-lg" />
              </div>
              {fieldError("companyName")}
            </div>

            <div className="space-y-2 flex flex-col">
              <Label htmlFor="companyDescription" className="text-sm font-medium text-slate-700 dark:text-slate-300">{t("company_description", "Company Description")}</Label>
              <Input id="companyDescription" name="companyDescription" placeholder={t("company_description_placeholder", "What does your business do?")} value={formik.values.companyDescription} onChange={formik.handleChange} onBlur={formik.handleBlur} className="h-11 px-4 bg-(--input-color) dark:bg-(--page-body-bg) border border-(--input-border-color) focus:border-primary rounded-lg" />
              {fieldError("companyDescription")}
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div className="space-y-2 flex flex-col">
                <Label htmlFor="country" className="text-sm font-medium text-slate-700 dark:text-slate-300">{t("country", "Country")} *</Label>
                <select id="country" name="country" value={formik.values.country} onChange={handleCountryChange} onBlur={formik.handleBlur} className={selectClass}>
                  {COUNTRIES.map((c: any) => (
                    <option key={c.code} value={c.name}>{c.name}</option>
                  ))}
                </select>
                {fieldError("country")}
              </div>

              <div className="space-y-2 flex flex-col">
                <Label htmlFor="state" className="text-sm font-medium text-slate-700 dark:text-slate-300">{t("state", "State")} *</Label>
                {isIndia ? (
                  <select id="state" name="state" value={formik.values.state} onChange={formik.handleChange} onBlur={formik.handleBlur} className={selectClass}>
                    <option value="">{t("select_state", "Select State")}</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                ) : (
                  <Input id="state" name="state" placeholder={t("enter_state", "Enter State")} value={formik.values.state} onChange={formik.handleChange} onBlur={formik.handleBlur} className="h-11 px-4 bg-(--input-color) dark:bg-(--page-body-bg) border border-(--input-border-color) focus:border-primary rounded-lg" />
                )}
                {fieldError("state")}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div className="space-y-2 flex flex-col">
                <Label htmlFor="companySize" className="text-sm font-medium text-slate-700 dark:text-slate-300">{t("company_size", "Company Size")} *</Label>
                <select id="companySize" name="companySize" value={formik.values.companySize} onChange={formik.handleChange} onBlur={formik.handleBlur} className={selectClass}>
                  <option value="">{t("select_company_size", "Select Company Size")}</option>
                  {COMPANY_SIZES.map((s) => (
                    <option key={s} value={s}>{s} {t("employees", "employees")}</option>
                  ))}
                </select>
                {fieldError("companySize")}
              </div>

              <div className="space-y-2 flex flex-col">
                <Label htmlFor="industry" className="text-sm font-medium text-slate-700 dark:text-slate-300">{t("industry", "Industry")} *</Label>
                <select id="industry" name="industry" value={formik.values.industry} onChange={formik.handleChange} onBlur={formik.handleBlur} className={selectClass}>
                  <option value="">{t("select_industry", "Select Industry")}</option>
                  {INDUSTRIES.map((i) => (
                    <option key={i} value={i}>{i}</option>
                  ))}
                </select>
                {fieldError("industry")}
              </div>
            </div>

            <div className="space-y-2 flex flex-col">
              <Label htmlFor="websiteUrl" className="text-sm font-medium text-slate-700 dark:text-slate-300">{t("website_url", "Website URL")}</Label>
              <div className="relative">
                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input id="websiteUrl" name="websiteUrl" placeholder="https://www.example.com" value={formik.values.websiteUrl} onChange={formik.handleChange} onBlur={formik.handleBlur} className="pl-12 h-11 bg-(--input-color) dark:bg-(--page-body-bg) border border-(--input-border-color) focus:border-primary rounded-lg" />
              </div>
              {fieldError("websiteUrl")}
            </div>

            {/* GSTIN and PAN are Indian tax identifiers, so they follow the same
                country rule the billing-currency field already uses. Both stay
                optional: a business that has not registered yet still needs to
                finish signing up. Supplying them puts the buyer's identity on
                every invoice, which B2B customers need to claim input credit. */}
            {isIndia && (
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2 flex flex-col">
                  <Label htmlFor="taxNumber" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t("company_gst", "Company GST")}{" "}
                    <span className="text-slate-400 font-normal">({t("optional", "optional")})</span>
                  </Label>
                  <Input
                    id="taxNumber"
                    name="taxNumber"
                    placeholder="27ABCDE1234F1Z5"
                    maxLength={15}
                    autoCapitalize="characters"
                    spellCheck={false}
                    value={formik.values.taxNumber}
                    onChange={(e) => formik.setFieldValue("taxNumber", e.target.value.toUpperCase())}
                    onBlur={formik.handleBlur}
                    className="h-11 px-4 uppercase bg-(--input-color) dark:bg-(--page-body-bg) border border-(--input-border-color) focus:border-primary rounded-lg"
                  />
                  {fieldError("taxNumber")}
                </div>

                <div className="space-y-2 flex flex-col">
                  <Label htmlFor="panNumber" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t("company_pan", "Company PAN")}{" "}
                    <span className="text-slate-400 font-normal">({t("optional", "optional")})</span>
                  </Label>
                  <Input
                    id="panNumber"
                    name="panNumber"
                    placeholder="ABCDE1234F"
                    maxLength={10}
                    autoCapitalize="characters"
                    spellCheck={false}
                    value={formik.values.panNumber}
                    onChange={(e) => formik.setFieldValue("panNumber", e.target.value.toUpperCase())}
                    onBlur={formik.handleBlur}
                    className="h-11 px-4 uppercase bg-(--input-color) dark:bg-(--page-body-bg) border border-(--input-border-color) focus:border-primary rounded-lg"
                  />
                  {fieldError("panNumber")}
                </div>
              </div>
            )}

            <div className={`grid gap-5 ${isIndia ? "grid-cols-1" : "sm:grid-cols-2"}`}>
              {!isIndia && (
                <div className="space-y-2 flex flex-col">
                  <Label htmlFor="billingCurrency" className="text-sm font-medium text-slate-700 dark:text-slate-300">{t("preferred_billing_currency", "Preferred Billing Currency")}</Label>
                  <select id="billingCurrency" name="billingCurrency" value={formik.values.billingCurrency} onChange={formik.handleChange} onBlur={formik.handleBlur} className={selectClass}>
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  {fieldError("billingCurrency")}
                </div>
              )}

              <div className="space-y-2 flex flex-col">
                <Label htmlFor="timezone" className="text-sm font-medium text-slate-700 dark:text-slate-300">{t("timezone", "Timezone")} *</Label>
                <select id="timezone" name="timezone" value={formik.values.timezone} onChange={formik.handleChange} onBlur={formik.handleBlur} className={selectClass}>
                  {timezones.map((tz) => (
                    <option key={tz.value} value={tz.value}>{tz.label}</option>
                  ))}
                </select>
                {fieldError("timezone")}
              </div>
            </div>

            <Button type="submit" disabled={isSaving || isContextLoading} className="w-full h-13 px-4.5 py-5 bg-primary text-white rounded-lg shadow-lg shadow-emerald-500/30 transition-all text-sm font-semibold">
              {isSaving ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {t("saving", "Saving...")}
                </div>
              ) : (
                t("complete_sign_up", "Complete Sign Up")
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

// Reached from the onboarding email with the tenant id in the query string, so it
// reads useSearchParams() — which needs a Suspense boundary above it or the route
// cannot be prerendered. See the same note in ResetPassword.tsx.
export const BusinessRegistrationPage = () => (
  <Suspense fallback={<div className="min-h-screen" />}>
    <BusinessRegistrationFormInner />
  </Suspense>
);
