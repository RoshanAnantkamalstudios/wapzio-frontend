/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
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
import { AI_CAMPAIGN_GOALS, AI_PLAN_STORAGE_KEY, AI_RUN_FOR } from "@/src/data/facebook";
import { useGenerateFbAdCampaignPlanMutation } from "@/src/redux/api/facebookApi";
import { ROUTES } from "@/src/constants/route";
import { AlertTriangle, ArrowRight, Info, Loader2, Sparkles } from "lucide-react";

/**
 * Build with AI — the whole campaign from a short brief.
 *
 * The client answers nine questions instead of filling the wizard's four
 * steps by hand. The model picks the audience, the interests, the languages,
 * the budget and the words; the backend pins the Meta objective and delivery
 * to the goal that was chosen and looks every interest and place up against
 * Meta's own lists, so nothing invented reaches the API.
 *
 * The picture stays manual. An AI image is its own feature and its own
 * decision, and the wizard already has one.
 *
 * Nothing is created here or on the review screen. The plan is handed to the
 * wizard, which opens pre-filled and fully editable, and the client presses
 * Create as always.
 */

interface AiCampaignDialogProps {
  open: boolean;
  onClose: () => void;
  adAccountId: string;
  defaults?: { business_name?: string; page_name?: string };
}

const number = (value: number | null | undefined) =>
  value == null ? null : new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(value);

export const AiCampaignDialog: React.FC<AiCampaignDialogProps> = ({ open, onClose, adAccountId, defaults }) => {
  const { t } = useTranslation();
  const router = useRouter();

  // Mounted only while open (see the callers), so the initial state is right
  // each time and nothing has to be reset in an effect.
  const [businessName, setBusinessName] = useState(() => defaults?.business_name || defaults?.page_name || "");
  const [product, setProduct] = useState("");
  const [offer, setOffer] = useState("");
  const [goal, setGoal] = useState("whatsapp_chats");
  const [locations, setLocations] = useState("");
  const [audience, setAudience] = useState("");
  const [budgetHint, setBudgetHint] = useState("");
  const [runFor, setRunFor] = useState("ongoing");
  const [language, setLanguage] = useState("English");

  const [plan, setPlan] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generate, { isLoading }] = useGenerateFbAdCampaignPlanMutation();

  const goalRow = AI_CAMPAIGN_GOALS.find((g) => g.value === goal);

  const run = async () => {
    if (!product.trim()) {
      setError(t("ai_campaign_product_required", "Say what you sell first."));
      return;
    }
    if (!adAccountId) {
      setError(t("ai_campaign_no_account", "Choose an ad account first."));
      return;
    }
    setError(null);
    try {
      const result = await generate({
        ad_account_id: adAccountId,
        business_name: businessName,
        product,
        offer,
        goal,
        locations,
        audience,
        budget_hint: budgetHint,
        run_for: runFor,
        language,
      }).unwrap();
      if (!result?.data?.form) throw new Error(t("ai_campaign_failed", "The AI could not plan the campaign. Try again."));
      setPlan(result.data);
    } catch (err: any) {
      setError(err?.data?.error || err?.message || t("ai_campaign_failed", "The AI could not plan the campaign. Try again."));
    }
  };

  const openInWizard = () => {
    if (!plan?.form) return;
    try {
      sessionStorage.setItem(AI_PLAN_STORAGE_KEY, JSON.stringify(plan.form));
    } catch {
      // A browser with storage switched off cannot carry the plan across the
      // navigation, and silently opening an empty wizard would be worse than
      // saying so.
      setError(t("ai_campaign_storage_failed", "Your browser blocked storage, so the plan cannot be opened. Allow site data and try again."));
      return;
    }
    onClose();
    router.push(`${ROUTES.FacebookAccount}/wizard?accountId=${encodeURIComponent(adAccountId)}&ai=1`);
  };

  const fieldClass = "h-10 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)";
  const labelClass = "text-[10px] font-bold text-slate-400 uppercase tracking-wider";

  const summary = plan?.summary;
  const unresolved = plan?.unresolved;
  const missing = [
    ...(unresolved?.interests || []),
    ...(unresolved?.locations || []),
    ...(unresolved?.languages || []),
  ];

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-3xl! max-w-[calc(100%-2rem)]! gap-0! dark:bg-(--card-color) p-0! overflow-hidden border-none shadow rounded-lg flex flex-col max-h-[92vh]">
        <DialogHeader className="p-6 pb-4 bg-slate-50/50 dark:bg-(--card-color) gap-1">
          <DialogTitle className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Sparkles size={18} className="text-primary" />
            {t("ai_campaign_title", "Build the campaign with AI")}
          </DialogTitle>
          <DialogDescription className="text-slate-500 font-medium">
            {t(
              "ai_campaign_hint",
              "Answer a few questions. The AI fills the audience, interests, budget and the words — you add the picture and change anything you like before it goes live.",
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="sm:p-6 p-4 pt-2! space-y-5 overflow-y-auto table-custom-scrollbar">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <Label className={labelClass}>{t("ai_campaign_product", "What do you sell?")} *</Label>
              <Textarea
                value={product}
                onChange={(e) => setProduct(e.target.value)}
                rows={2}
                placeholder={t("ai_campaign_product_placeholder", "e.g. Handmade gold jewellery, bridal sets and daily wear, own showroom since 1998")}
                className="bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label className={labelClass}>{t("ai_campaign_business", "Business name")}</Label>
              <Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder={t("ai_campaign_business_placeholder", "e.g. Shineops Jewellers")} className={fieldClass} />
            </div>
            <div className="space-y-1.5">
              <Label className={labelClass}>{t("ai_campaign_offer", "Offer (optional)")}</Label>
              <Input value={offer} onChange={(e) => setOffer(e.target.value)} placeholder={t("ai_campaign_offer_placeholder", "e.g. 0% making charges this month")} className={fieldClass} />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label className={labelClass}>{t("ai_campaign_goal", "What do you want from this campaign?")}</Label>
              <Select value={goal} onValueChange={setGoal}>
                <SelectTrigger className={fieldClass}><SelectValue /></SelectTrigger>
                <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                  {AI_CAMPAIGN_GOALS.map((o) => (
                    <SelectItem key={o.value} value={o.value} className="dark:hover:bg-(--table-hover) text-sm">
                      {t(`ai_goal_${o.value}`, o.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {goalRow ? (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium pt-0.5">
                  {t(`ai_goal_note_${goalRow.value}`, goalRow.note)}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label className={labelClass}>{t("ai_campaign_where", "Where should it run?")}</Label>
              <Input value={locations} onChange={(e) => setLocations(e.target.value)} placeholder={t("ai_campaign_where_placeholder", "e.g. Nashik, Pune — or All India")} className={fieldClass} />
            </div>
            <div className="space-y-1.5">
              <Label className={labelClass}>{t("ai_campaign_audience", "Who buys it? (optional)")}</Label>
              <Input value={audience} onChange={(e) => setAudience(e.target.value)} placeholder={t("ai_campaign_audience_placeholder", "e.g. women 25-40 shopping for weddings")} className={fieldClass} />
            </div>

            <div className="space-y-1.5">
              <Label className={labelClass}>{t("ai_campaign_budget_hint", "Budget a day (optional)")}</Label>
              <Input
                value={budgetHint}
                onChange={(e) => setBudgetHint(e.target.value.replace(/[^\d]/g, ""))}
                inputMode="numeric"
                placeholder={t("ai_campaign_budget_placeholder", "Leave blank and the AI decides")}
                className={fieldClass}
              />
            </div>
            <div className="space-y-1.5">
              <Label className={labelClass}>{t("ai_campaign_run_for", "Run for")}</Label>
              <Select value={runFor} onValueChange={setRunFor}>
                <SelectTrigger className={fieldClass}><SelectValue /></SelectTrigger>
                <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                  {AI_RUN_FOR.map((o) => (
                    <SelectItem key={o.value} value={o.value} className="dark:hover:bg-(--table-hover) text-sm">
                      {t(`ai_run_for_${o.value}`, o.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label className={labelClass}>{t("ai_campaign_language", "Write the ad in")}</Label>
              <Input value={language} onChange={(e) => setLanguage(e.target.value)} placeholder="English, Hindi, Marathi…" className={fieldClass} />
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Button type="button" onClick={run} disabled={isLoading} className="h-10 rounded-lg font-bold text-xs gap-2 bg-primary text-white hover:bg-primary/90">
              {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              {isLoading
                ? t("ai_campaign_working", "Planning the campaign…")
                : plan
                  ? t("ai_campaign_again", "Plan it again")
                  : t("ai_campaign_generate", "Plan the campaign")}
            </Button>
            {isLoading ? (
              <span className="text-[11px] text-slate-500 font-medium">
                {t("ai_campaign_working_note", "Writing the plan, then checking every interest and place against Meta. Around half a minute.")}
              </span>
            ) : null}
          </div>

          {error ? (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 dark:bg-red-500/10 dark:border-red-500/30 px-3 py-2.5">
              <AlertTriangle size={15} className="text-red-500 mt-0.5 shrink-0" />
              <p className="text-xs font-semibold text-red-600 dark:text-red-400">{error}</p>
            </div>
          ) : null}

          {summary ? (
            <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 dark:bg-(--page-body-bg) border-b border-slate-200 dark:border-(--card-border-color)">
                <p className="text-xs font-bold text-slate-700 dark:text-white">
                  {t("ai_campaign_plan_ready", "Here is the plan")}
                </p>
                <p className="text-[11px] text-slate-500 font-medium">
                  {t("ai_campaign_plan_ready_note", "Nothing has been created. Open it in the wizard to check every field and publish.")}
                </p>
              </div>

              <dl className="divide-y divide-slate-100 dark:divide-(--card-border-color)">
                <Row label={t("ai_row_goal", "Goal")} value={summary.goal_label} />
                <Row
                  label={t("ai_row_budget", "Budget")}
                  value={`${summary.currency} ${summary.daily_budget} ${t("per_day", "per day")}`}
                  note={[
                    summary.budget_reason,
                    summary.budget_anchored ? t("ai_budget_anchored", "Sized from this account's own last 30 days.") : null,
                    summary.budget_raised
                      ? t("ai_budget_raised", "Raised to Meta's minimum of {{floor}} for this kind of campaign.", { floor: summary.budget_floor })
                      : null,
                    summary.budget_capped ? t("ai_budget_capped", "Pulled back to stay near the budget you gave.") : null,
                    summary.budget_high ? t("ai_budget_high", "Much higher than usual for this kind of campaign — check it before you switch the campaign on.") : null,
                  ]}
                />
                <Row
                  label={t("ai_row_audience", "Audience")}
                  value={`${summary.age_range?.[0]}–${summary.age_range?.[1]}, ${
                    summary.genders?.length === 2
                      ? t("all_genders", "all genders")
                      : summary.genders?.[0] === 1
                        ? t("men", "men")
                        : t("women", "women")
                  }`}
                  note={(summary.interests || []).join(" · ")}
                />
                <Row label={t("ai_row_places", "Places")} value={(summary.locations || []).join(", ") || "—"} />
                {summary.languages?.length ? (
                  <Row label={t("ai_row_languages", "Languages")} value={summary.languages.join(", ")} />
                ) : null}
                {summary.reach ? (
                  <Row
                    label={t("ai_row_reach", "Meta's reach estimate")}
                    value={`${number(summary.reach.lower) || "—"} – ${number(summary.reach.upper) || "—"} ${t("people", "people")}`}
                  />
                ) : null}
                <Row
                  label={t("ai_row_runs", "Runs for")}
                  value={
                    summary.runs_for_days
                      ? t("ai_days", "{{count}} days", { count: summary.runs_for_days })
                      : t("no_end_date", "No end date")
                  }
                />
              </dl>

              {(missing.length > 0 || summary.needs_lead_form) && (
                <div className="px-4 py-3 border-t border-slate-200 dark:border-(--card-border-color) space-y-2 bg-amber-50/60 dark:bg-amber-500/10">
                  {missing.length > 0 ? (
                    <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 flex items-start gap-1.5">
                      <Info size={13} className="mt-0.5 shrink-0" />
                      {t(
                        "ai_campaign_unresolved",
                        "Meta had no match for {{list}} — add them yourself in the wizard if you want them.",
                        { list: missing.join(", ") },
                      )}
                    </p>
                  ) : null}
                  {summary.needs_lead_form ? (
                    <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 flex items-start gap-1.5">
                      <Info size={13} className="mt-0.5 shrink-0" />
                      {t("ai_campaign_needs_form", "This goal needs an instant form. Pick one on the ad step before publishing.")}
                    </p>
                  ) : null}
                </div>
              )}

              <div className="px-4 py-3 border-t border-slate-200 dark:border-(--card-border-color) flex items-center justify-between gap-3 flex-wrap">
                <p className="text-[11px] text-slate-500 font-medium">
                  {t("ai_campaign_image_note", "The picture is still yours to add — the wizard asks for it on the ad step.")}
                </p>
                <Button type="button" onClick={openInWizard} className="h-10 rounded-lg font-bold text-xs gap-2 bg-primary text-white hover:bg-primary/90">
                  {t("ai_campaign_open", "Open in the wizard")}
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

/**
 * Several notes read as one paragraph, so each needs to end like a sentence.
 * The model's own reason often does not — "…for steady daily leads" running
 * straight into "Sized from this account's own last 30 days." reads as one
 * broken sentence rather than two.
 */
const asSentences = (note?: string | (string | null | undefined | false)[] | null) => {
  const rows = (Array.isArray(note) ? note : [note]).filter(
    (row): row is string => typeof row === "string" && row.trim().length > 0,
  );
  if (!rows.length) return null;
  return rows.map((row) => (/[.!?]$/.test(row.trim()) ? row.trim() : `${row.trim()}.`)).join(" ");
};

const Row: React.FC<{
  label: string;
  value?: string | null;
  note?: string | (string | null | undefined | false)[] | null;
}> = ({ label, value, note }) => {
  const text = asSentences(note);
  return (
    <div className="px-4 py-2.5 grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-1 sm:gap-3">
      <dt className="text-[10px] font-bold text-slate-400 uppercase tracking-wider sm:pt-0.5">{label}</dt>
      <dd className="min-w-0">
        <p className="text-xs font-semibold text-slate-700 dark:text-white break-words">{value || "—"}</p>
        {text ? <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium break-words">{text}</p> : null}
      </dd>
    </div>
  );
};

export default AiCampaignDialog;
