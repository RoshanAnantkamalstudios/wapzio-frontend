/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import { useGenerateLeadFormPlanMutation } from "@/src/redux/api/facebookApi";
import { AlertTriangle, ArrowRight, Info, Loader2, Sparkles } from "lucide-react";

/**
 * Build with AI — a sentence about the business becomes the whole lead form.
 *
 * The create dialog asks for half a dozen decisions a non-technical client has
 * no vocabulary for: which of Meta's standard questions to tick, how many of
 * their own to add, whether the form should optimise for volume or for intent,
 * and what the opening screen says. Here they describe the business in plain
 * words instead, and the create dialog opens filled in — every field still
 * editable, Create still the thing they press.
 *
 * Nothing is created from here. The plan is handed back to the dialog that
 * opened this one.
 *
 * The two links stay the client's. A privacy policy and a thank-you page are
 * real addresses on their own site, and a model asked for one writes a
 * plausible dead link that Meta then shows to every person who opens the form.
 * The backend suggests the privacy link off their own previous form when they
 * have made one, and otherwise it stays empty for them to paste — which is the
 * single field they still have to fill in by hand.
 */

export interface LeadFormPlan {
  form_name: string;
  form_type: string;
  standard_questions: string[];
  custom_questions: {
    key: string;
    label: string;
    type: string;
    options: string[];
    maps_to: string;
    field_label: string;
    field_type: string;
  }[];
  headline: string;
  overview: string;
  purpose: string;
}

export interface LeadFormPlanResult {
  plan: LeadFormPlan;
  privacy_policy?: { url: string; from_form?: string | null } | null;
}

/** Matches FORM_PURPOSES in backend/utils/lead-form-ai.js. */
const PURPOSES = [
  { value: "quote", label: "Send them a price or quote" },
  { value: "appointment", label: "Book an appointment or visit" },
  { value: "callback", label: "Call them back" },
  { value: "demo", label: "Give a demo or trial" },
  { value: "enquiry", label: "Answer a general enquiry" },
  { value: "signup", label: "Sign them up for an offer or list" },
];

/** Meta's standard question types, in the words the create dialog uses. */
const STANDARD_LABELS: Record<string, string> = {
  FULL_NAME: "Full name",
  EMAIL: "Email",
  PHONE: "Phone number",
  CITY: "City",
  STREET_ADDRESS: "Street address",
  POSTAL_CODE: "Postcode",
  DOB: "Date of birth",
  GENDER: "Gender",
  COMPANY_NAME: "Company name",
  JOB_TITLE: "Job title",
  WORK_EMAIL: "Work email",
  WORK_PHONE_NUMBER: "Work phone",
};

const MAP_LABELS: Record<string, string> = {
  name: "Contact name",
  email: "Email address",
  phone_number: "Phone number",
};

interface AiLeadFormDialogProps {
  open: boolean;
  onClose: () => void;
  /** Hands the plan to the create dialog, which fills itself in from it. */
  onApply: (result: LeadFormPlanResult) => void;
  pageId?: string;
  pageName?: string;
}

export const AiLeadFormDialog: React.FC<AiLeadFormDialogProps> = ({
  open,
  onClose,
  onApply,
  pageId,
  pageName,
}) => {
  const { t } = useTranslation();

  // null until the client types: the pages load after this mounts, so the page
  // name is not there to seed from on the first render, and seeding in an
  // effect would overwrite a name they had already cleared on purpose.
  const [businessName, setBusinessName] = useState<string | null>(null);
  const businessValue = businessName ?? pageName ?? "";
  const [product, setProduct] = useState("");
  const [purpose, setPurpose] = useState("enquiry");
  const [audience, setAudience] = useState("");
  const [qualify, setQualify] = useState("");
  const [offer, setOffer] = useState("");
  const [language, setLanguage] = useState("English");

  const [result, setResult] = useState<LeadFormPlanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generate, { isLoading }] = useGenerateLeadFormPlanMutation();

  const run = async () => {
    if (!product.trim()) {
      setError(t("ai_form_product_required", "Say what the business does first."));
      return;
    }
    setError(null);
    try {
      const response = await generate({
        page_id: pageId,
        business_name: businessValue,
        product,
        purpose,
        audience,
        qualify,
        offer,
        language,
      }).unwrap();

      if (!response?.data?.plan) {
        throw new Error(t("ai_form_failed", "The AI could not build the form. Try again."));
      }
      setResult(response.data as LeadFormPlanResult);
    } catch (err: any) {
      setError(err?.data?.error || err?.message || t("ai_form_failed", "The AI could not build the form. Try again."));
    }
  };

  const apply = () => {
    if (!result) return;
    onApply(result);
    onClose();
  };

  const fieldClass = "h-10 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)";
  const labelClass = "text-[10px] font-bold text-slate-400 uppercase tracking-wider";

  const plan = result?.plan;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-3xl! max-w-[calc(100%-2rem)]! gap-0! dark:bg-(--card-color) p-0! overflow-hidden border-none shadow rounded-lg flex flex-col max-h-[92vh]">
        <DialogHeader className="p-6 pb-4 bg-slate-50/50 dark:bg-(--card-color) gap-1">
          <DialogTitle className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Sparkles size={18} className="text-primary" />
            {t("ai_form_title", "Build the form with AI")}
          </DialogTitle>
          <DialogDescription className="text-slate-500 font-medium">
            {t(
              "ai_form_hint",
              "Say what the business does. The AI picks the questions, writes the opening screen and decides where every answer lands in your contact list — then fills the form in for you to check.",
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="sm:p-6 p-4 pt-2! space-y-5 overflow-y-auto table-custom-scrollbar">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <Label className={labelClass}>{t("ai_form_product", "What does the business do?")} *</Label>
              <Textarea
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                rows={2}
                placeholder={t(
                  "ai_form_product_placeholder",
                  "e.g. We fit modular kitchens in Nashik — design, fitting and a 5-year warranty",
                )}
                className="bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label className={labelClass}>{t("ai_form_business", "Business name")}</Label>
              <Input
                value={businessValue}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder={t("ai_form_business_placeholder", "e.g. Shineops Interiors")}
                className={fieldClass}
              />
            </div>

            <div className="space-y-1.5">
              <Label className={labelClass}>{t("ai_form_purpose", "After someone fills it, you will…")}</Label>
              <Select value={purpose} onValueChange={setPurpose}>
                <SelectTrigger className={fieldClass}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                  {PURPOSES.map((o) => (
                    <SelectItem key={o.value} value={o.value} className="dark:hover:bg-(--table-hover) text-sm">
                      {t(`ai_form_purpose_${o.value}`, o.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label className={labelClass}>
                {t("ai_form_qualify", "What do you need to know before you can help them? (optional)")}
              </Label>
              <Input
                value={qualify}
                onChange={(e) => setQualify(e.target.value)}
                placeholder={t("ai_form_qualify_placeholder", "e.g. kitchen size, and roughly when they want it fitted")}
                className={fieldClass}
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {t(
                  "ai_form_qualify_note",
                  "This is what becomes your own questions. Leave it empty and the form stays short — you can always ask the rest on WhatsApp.",
                )}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label className={labelClass}>{t("ai_form_audience", "Who fills it in? (optional)")}</Label>
              <Input
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder={t("ai_form_audience_placeholder", "e.g. families moving into a new flat")}
                className={fieldClass}
              />
            </div>

            <div className="space-y-1.5">
              <Label className={labelClass}>{t("ai_form_offer", "What are they offered? (optional)")}</Label>
              <Input
                value={offer}
                onChange={(e) => setOffer(e.target.value)}
                placeholder={t("ai_form_offer_placeholder", "e.g. a free design visit")}
                className={fieldClass}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label className={labelClass}>{t("ai_form_language", "Write the form in")}</Label>
              <Input
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                placeholder="English, Hindi, Marathi…"
                className={fieldClass}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Button
              type="button"
              onClick={run}
              disabled={isLoading}
              className="h-10 rounded-lg font-bold text-xs gap-2 bg-primary text-white hover:bg-primary/90"
            >
              {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              {isLoading
                ? t("ai_form_working", "Building the form…")
                : plan
                  ? t("ai_form_again", "Build it again")
                  : t("ai_form_generate", "Build the form")}
            </Button>
            {isLoading ? (
              <span className="text-[11px] text-slate-500 font-medium">
                {t("ai_form_working_note", "A few seconds. Nothing is created on Meta.")}
              </span>
            ) : null}
          </div>

          {error ? (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 dark:bg-red-500/10 dark:border-red-500/30 px-3 py-2.5">
              <AlertTriangle size={15} className="text-red-500 mt-0.5 shrink-0" />
              <p className="text-xs font-semibold text-red-600 dark:text-red-400">{error}</p>
            </div>
          ) : null}

          {plan ? (
            <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 dark:bg-(--page-body-bg) border-b border-slate-200 dark:border-(--card-border-color)">
                <p className="text-xs font-bold text-slate-700 dark:text-white">
                  {t("ai_form_ready", "Here is the form")}
                </p>
                <p className="text-[11px] text-slate-500 font-medium">
                  {t("ai_form_ready_note", "Nothing has been created. Use it and every field is still yours to change.")}
                </p>
              </div>

              <dl className="divide-y divide-slate-100 dark:divide-(--card-border-color)">
                <Row label={t("ai_row_form_name", "Form name")} value={plan.form_name} />
                <Row
                  label={t("ai_row_form_type", "Set to")}
                  value={
                    plan.form_type === "HIGHER_INTENT"
                      ? t("form_higher_intent", "Better quality leads")
                      : t("form_more_volume", "More leads")
                  }
                  note={
                    plan.form_type === "HIGHER_INTENT"
                      ? t("form_higher_intent_hint", "Adds a review step before sending. Fewer leads, more serious ones.")
                      : t("form_more_volume_hint", "Submits in one tap. More leads, less certain about them.")
                  }
                />
                <Row
                  label={t("ai_row_asks", "Asks for")}
                  value={plan.standard_questions.map((q) => STANDARD_LABELS[q] || q).join(", ") || "—"}
                  note={t("ai_row_asks_note", "Meta fills these from the person's own profile, so they only confirm them.")}
                />
                {plan.custom_questions.length ? (
                  <div className="px-4 py-2.5 grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-1 sm:gap-3">
                    <dt className="text-[10px] font-bold text-slate-400 uppercase tracking-wider sm:pt-0.5">
                      {t("ai_row_own_questions", "Your own questions")}
                    </dt>
                    <dd className="min-w-0 space-y-2">
                      {plan.custom_questions.map((q) => (
                        <div key={q.key}>
                          <p className="text-xs font-semibold text-slate-700 dark:text-white break-words">{q.label}</p>
                          {q.options.length ? (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium break-words">
                              {q.options.join(" · ")}
                            </p>
                          ) : null}
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                            {q.maps_to === "new_field"
                              ? t("ai_row_maps_new", "Saved to a new data field, “{{label}}”", { label: q.field_label })
                              : t("ai_row_maps_contact", "Saved to {{label}}", {
                                  label: MAP_LABELS[q.maps_to] || q.maps_to,
                                })}
                          </p>
                        </div>
                      ))}
                    </dd>
                  </div>
                ) : (
                  <Row
                    label={t("ai_row_own_questions", "Your own questions")}
                    value={t("ai_row_no_own_questions", "None")}
                    note={t(
                      "ai_row_no_own_questions_note",
                      "The standard questions cover it. Every extra question loses leads, so the rest is better asked on WhatsApp.",
                    )}
                  />
                )}
                <Row label={t("ai_row_headline", "Opening screen")} value={plan.headline} note={plan.overview} />
              </dl>

              <div className="px-4 py-3 border-t border-slate-200 dark:border-(--card-border-color) space-y-2 bg-amber-50/60 dark:bg-amber-500/10">
                {result?.privacy_policy?.url ? (
                  <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 flex items-start gap-1.5">
                    <Info size={13} className="mt-0.5 shrink-0" />
                    {t(
                      "ai_form_privacy_reused",
                      "Your privacy policy link is filled in from your form “{{form}}”. Change it if it should be a different page.",
                      { form: result.privacy_policy.from_form || t("ai_form_privacy_earlier", "an earlier form") },
                    )}
                  </p>
                ) : (
                  <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 flex items-start gap-1.5">
                    <Info size={13} className="mt-0.5 shrink-0" />
                    {t(
                      "ai_form_privacy_missing",
                      "One thing left for you: paste your privacy policy link. Meta refuses a lead form without one, and it has to be a real page on your site — so the AI will not invent it.",
                    )}
                  </p>
                )}
              </div>

              <div className="px-4 py-3 border-t border-slate-200 dark:border-(--card-border-color) flex items-center justify-between gap-3 flex-wrap">
                <p className="text-[11px] text-slate-500 font-medium">
                  {t("ai_form_mapping_note", "Where each answer lands is set up with the form — you can change it on the mapping screen afterwards.")}
                </p>
                <Button
                  type="button"
                  onClick={apply}
                  className="h-10 rounded-lg font-bold text-xs gap-2 bg-primary text-white hover:bg-primary/90"
                >
                  {t("ai_form_use", "Use this form")}
                  <ArrowRight size={14} />
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
};

const Row: React.FC<{ label: string; value?: string | null; note?: string | null }> = ({ label, value, note }) => (
  <div className="px-4 py-2.5 grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-1 sm:gap-3">
    <dt className="text-[10px] font-bold text-slate-400 uppercase tracking-wider sm:pt-0.5">{label}</dt>
    <dd className="min-w-0">
      <p className="text-xs font-semibold text-slate-700 dark:text-white break-words">{value || "—"}</p>
      {note ? <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium break-words">{note}</p> : null}
    </dd>
  </div>
);

export default AiLeadFormDialog;
