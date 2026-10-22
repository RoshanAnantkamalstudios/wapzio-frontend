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
import {
  AI_CAMPAIGN_GOALS,
  AI_CAMPAIGN_SEND_WHEN,
  AI_CAMPAIGN_TONES,
  CAMPAIGN_AI_PLAN_STORAGE_KEY,
} from "@/src/data/campaign";
import { useGenerateCampaignPlanMutation } from "@/src/redux/api/campaignApi";
import { useAppSelector } from "@/src/redux/hooks";
import { TEMPLATE_AI_DRAFT_STORAGE_KEY } from "@/src/data/AiTemplates";
import { ROUTES } from "@/src/constants/route";
import type { CampaignAiPlan } from "@/src/types/campaign";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  FileText,
  Info,
  Loader2,
  Sparkles,
  Users,
} from "lucide-react";

/**
 * Build with AI — a whole broadcast from a short brief.
 *
 * The client answers six questions instead of filling the wizard's six steps by
 * hand. The AI picks which of their *already approved* templates fits, maps the
 * template's variables to contact fields, chooses the audience from their own
 * tags and segments, and suggests a send time.
 *
 * Nothing is created here. The plan is handed to the same wizard, which opens
 * pre-filled and fully editable, and the client presses Create as always — so
 * the manual wizard is still the only thing that makes a campaign, and it keeps
 * working untouched for anyone who does not use this.
 *
 * Two things the AI is never allowed to do: write the message (Meta approved
 * the template's words, they cannot be edited at send time) and tick the
 * compliance affirmations (those are the client's own declaration).
 */

interface AiCampaignPlanDialogProps {
  open: boolean;
  onClose: () => void;
}

const labelClass = "text-[10px] font-bold text-slate-400 uppercase tracking-wider";
const fieldClass = "h-10 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)";

export const AiCampaignPlanDialog: React.FC<AiCampaignPlanDialogProps> = ({ open, onClose }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const wabaId = selectedWorkspace?.waba_id || "";

  const [product, setProduct] = useState("");
  const [offer, setOffer] = useState("");
  const [goal, setGoal] = useState("sales");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("friendly");
  const [sendWhen, setSendWhen] = useState("after_review");
  const [notes, setNotes] = useState("");

  const [plan, setPlan] = useState<CampaignAiPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generate, { isLoading }] = useGenerateCampaignPlanMutation();

  const labelFor = (list: { value: string; label: string }[], value: string) =>
    list.find((o) => o.value === value)?.label || value;

  const run = async () => {
    if (!product.trim()) {
      setError(t("ai_campaign_plan_product_required", "Say what the campaign is about first."));
      return;
    }
    setError(null);
    try {
      const result = await generate({
        product,
        offer,
        goal: labelFor(AI_CAMPAIGN_GOALS, goal),
        audience,
        tone: labelFor(AI_CAMPAIGN_TONES, tone),
        send_when: labelFor(AI_CAMPAIGN_SEND_WHEN, sendWhen),
        // The raw choice as well as its label. "After I review it" is enforced
        // in code on the backend, because the model scheduled a campaign for
        // the next morning after being told the client would send it
        // themselves.
        send_when_key: sendWhen,
        notes,
      }).unwrap();
      if (!result?.data) throw new Error();
      setPlan(result.data);
    } catch (err: any) {
      setError(
        err?.data?.error ||
          t("ai_campaign_plan_failed", "The AI could not plan the campaign. Try again, or add a little more detail."),
      );
    }
  };

  /**
   * Hands the drafted template to the template builder.
   *
   * The button used to drop the client on the template list with the draft left
   * behind on a closed dialog, which meant retyping the whole body by hand —
   * the dead end this feature exists to remove. Same mechanism as the campaign
   * plan: sessionStorage plus a flag on the URL, read once and cleared.
   */
  const openTemplateBuilder = () => {
    const brief = plan?.template_brief;
    if (!wabaId) {
      // Without a connected WABA there is no template builder to open.
      setError(
        t(
          "ai_campaign_plan_no_waba",
          "Connect a WhatsApp number first — templates belong to a WhatsApp Business account.",
        ),
      );
      return;
    }
    if (brief?.suggested_body) {
      try {
        sessionStorage.setItem(
          TEMPLATE_AI_DRAFT_STORAGE_KEY,
          JSON.stringify({
            template_name: brief.suggested_name || "",
            category: brief.category || "MARKETING",
            language: "en_US",
            message_body: brief.suggested_body,
            variables_example: brief.variables_example || [],
          }),
        );
      } catch {
        // Storage off: still open the builder, just empty. Better than a dead
        // button, and the draft is still on screen behind the dialog.
      }
    }
    onClose();
    router.push(`${ROUTES.MessageTemplates}/${wabaId}/create?platform=whatsapp&ai_draft=1`);
  };

  const openInWizard = () => {
    if (!plan?.form) return;
    try {
      sessionStorage.setItem(CAMPAIGN_AI_PLAN_STORAGE_KEY, JSON.stringify(plan.form));
    } catch {
      // Storage switched off cannot carry a whole form across the navigation,
      // and opening an empty wizard would be worse than saying so.
      setError(
        t(
          "ai_campaign_plan_storage_failed",
          "Your browser blocked site storage, so the plan cannot be opened. Allow site data and try again.",
        ),
      );
      return;
    }
    onClose();
    router.push(`${ROUTES.MessageCampaignsAdd}?ai=1`);
  };

  const summary = plan?.summary;
  const warnings: string[] = plan?.warnings || [];

  /*
   * The send time in the client's own locale. The backend sends the raw local
   * "YYYY-MM-DDTHH:mm" because only the browser knows how to write a date for
   * the person reading it — this reached the screen as "2026-10-23T09:30",
   * which is not something a non-technical client should be asked to check.
   */
  const scheduleLabel = (() => {
    if (!summary?.schedule_at) {
      return t("ai_campaign_plan_schedule_manual", "When you press Create");
    }
    const when = new Date(summary.schedule_at);
    if (Number.isNaN(when.getTime())) return summary.schedule_at;
    return when.toLocaleString(undefined, {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  })();

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-2xl! max-w-[calc(100%-2rem)]! gap-0! dark:bg-(--card-color) p-0! overflow-hidden border-none shadow rounded-lg flex flex-col max-h-[92vh]">
        <DialogHeader className="p-6 pb-4 bg-slate-50/50 dark:bg-(--card-color) gap-1">
          <DialogTitle className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Sparkles size={18} className="text-primary" />
            {t("ai_campaign_plan_title", "Build the campaign with AI")}
          </DialogTitle>
          <DialogDescription className="text-slate-500 font-medium">
            {t(
              "ai_campaign_plan_hint",
              "Answer a few questions. The AI picks one of your approved templates, fills the variables, chooses the audience and suggests a time — then the normal wizard opens with all of it filled in, for you to change or create as usual.",
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="sm:p-6 p-4 pt-2! space-y-5 overflow-y-auto table-custom-scrollbar">
          {!plan ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <Label className={labelClass}>
                  {t("ai_campaign_plan_product", "What is this campaign about?")} *
                </Label>
                <Textarea
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                  rows={2}
                  placeholder={t(
                    "ai_campaign_plan_product_placeholder",
                    "e.g. Diwali sale on our bridal jewellery range, 10 days only",
                  )}
                  className="bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <Label className={labelClass}>{t("ai_campaign_plan_goal", "What do you want from it?")}</Label>
                <Select value={goal} onValueChange={setGoal}>
                  <SelectTrigger className={fieldClass}><SelectValue /></SelectTrigger>
                  <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                    {AI_CAMPAIGN_GOALS.map((o) => (
                      <SelectItem key={o.value} value={o.value} className="dark:hover:bg-(--table-hover) text-sm">
                        {t(`ai_campaign_goal_${o.value}`, o.label)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className={labelClass}>{t("ai_campaign_plan_offer", "Offer (optional)")}</Label>
                <Input
                  value={offer}
                  onChange={(e) => setOffer(e.target.value)}
                  placeholder={t("ai_campaign_plan_offer_placeholder", "e.g. flat 20% off, code DIWALI20")}
                  className={fieldClass}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label className={labelClass}>{t("ai_campaign_plan_audience", "Who should get it? (optional)")}</Label>
                <Input
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  placeholder={t(
                    "ai_campaign_plan_audience_placeholder",
                    "e.g. my wedding enquiry tag — leave blank and the AI picks from your tags and segments",
                  )}
                  className={fieldClass}
                />
              </div>

              <div className="space-y-1.5">
                <Label className={labelClass}>{t("ai_campaign_plan_tone", "Tone")}</Label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger className={fieldClass}><SelectValue /></SelectTrigger>
                  <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                    {AI_CAMPAIGN_TONES.map((o) => (
                      <SelectItem key={o.value} value={o.value} className="dark:hover:bg-(--table-hover) text-sm">
                        {t(`ai_campaign_tone_${o.value}`, o.label)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className={labelClass}>{t("ai_campaign_plan_when", "When should it go?")}</Label>
                <Select value={sendWhen} onValueChange={setSendWhen}>
                  <SelectTrigger className={fieldClass}><SelectValue /></SelectTrigger>
                  <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                    {AI_CAMPAIGN_SEND_WHEN.map((o) => (
                      <SelectItem key={o.value} value={o.value} className="dark:hover:bg-(--table-hover) text-sm">
                        {t(`ai_campaign_when_${o.value}`, o.label)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label className={labelClass}>{t("ai_campaign_plan_notes", "Anything else? (optional)")}</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder={t(
                    "ai_campaign_plan_notes_placeholder",
                    "e.g. do not mention prices, our showroom is in Nashik",
                  )}
                  className="bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) resize-none"
                />
              </div>

              <p className="sm:col-span-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-start gap-2 bg-slate-50 dark:bg-(--page-body-bg) rounded-lg p-3">
                <Info size={14} className="text-primary mt-0.5 shrink-0" />
                {t(
                  "ai_campaign_plan_note_templates",
                  "The AI can only choose from templates Meta has already approved on your account — WhatsApp does not allow a broadcast on anything else. It never rewrites a template's words.",
                )}
              </p>
            </div>
          ) : plan.needs_template ? (
            /* No approved template fits. A dead end here is what sends clients
               away confused, so this names the gap and opens the builder. */
            <div className="space-y-4">
              <div className="rounded-lg border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-4 space-y-2">
                <p className="text-sm font-bold text-amber-800 dark:text-amber-300 flex items-center gap-2">
                  <AlertTriangle size={16} />
                  {t("ai_campaign_plan_needs_template", "No approved template fits this yet")}
                </p>
                <p className="text-xs text-amber-700 dark:text-amber-200/80 font-medium leading-relaxed">
                  {plan.why ||
                    t(
                      "ai_campaign_plan_needs_template_why",
                      "WhatsApp only lets a broadcast go out on a template Meta has approved, and none of yours matches this brief.",
                    )}
                </p>
              </div>

              {plan.template_brief?.suggested_body ? (
                <div className="space-y-2">
                  <Label className={labelClass}>
                    {t("ai_campaign_plan_suggested_template", "Suggested template to create")}
                  </Label>
                  {plan.template_brief.purpose ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      {plan.template_brief.purpose}
                    </p>
                  ) : null}
                  <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200 font-medium bg-slate-50 dark:bg-(--page-body-bg) rounded-lg p-4 border border-slate-200 dark:border-(--card-border-color)">
                    {plan.template_brief.suggested_body}
                  </pre>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-start gap-2">
                    <Info size={14} className="text-primary mt-0.5 shrink-0" />
                    {t(
                      "ai_campaign_plan_template_carried",
                      "Create this template opens the builder with this already filled in. Check it, then submit it to Meta yourself — approval usually takes a few minutes.",
                    )}
                  </p>
                </div>
              ) : null}
            </div>
          ) : (
            /* The plan. Shown before anything opens, so the client agrees to the
               template and the audience rather than discovering them mid-wizard. */
            <div className="space-y-4">
              {plan.why ? (
                <p className="text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed bg-primary/5 rounded-lg p-4 border border-primary/20">
                  {plan.why}
                </p>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) p-4 space-y-1">
                  <p className={labelClass}>
                    <FileText size={12} className="inline mr-1" />
                    {t("ai_campaign_plan_template", "Template")}
                  </p>
                  <p
                    className="text-sm font-bold text-slate-800 dark:text-white leading-snug [overflow-wrap:anywhere]"
                    title={summary?.template_name}
                  >
                    {summary?.template_name}
                  </p>
                  <p className="text-[11px] text-slate-400 font-semibold">
                    {summary?.template_category} · {summary?.template_language}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) p-4 space-y-1">
                  <p className={labelClass}>
                    <Users size={12} className="inline mr-1" />
                    {t("ai_campaign_plan_audience_label", "Audience")}
                  </p>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">{summary?.audience_label}</p>
                  <p className="text-[11px] text-slate-400 font-semibold">
                    {t("ai_campaign_plan_contacts", "{{count}} contacts", { count: summary?.audience_count ?? 0 })}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) p-4 space-y-1">
                  <p className={labelClass}>
                    <CalendarClock size={12} className="inline mr-1" />
                    {t("ai_campaign_plan_when", "When")}
                  </p>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">{scheduleLabel}</p>
                  <p className="text-[11px] text-slate-400 font-semibold">
                    {summary?.schedule_at
                      ? t("ai_campaign_plan_when_scheduled", "Change it on the Scheduling step")
                      : t("ai_campaign_plan_when_manual", "Nothing goes out until you press Create")}
                  </p>
                </div>
              </div>

              {summary?.template_body ? (
                <div className="space-y-2">
                  <Label className={labelClass}>{t("ai_campaign_plan_message", "The message")}</Label>
                  <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200 font-medium bg-slate-50 dark:bg-(--page-body-bg) rounded-lg p-4 border border-slate-200 dark:border-(--card-border-color)">
                    {summary.template_body}
                  </pre>
                </div>
              ) : null}

              {summary?.variables?.length ? (
                <div className="space-y-2">
                  <Label className={labelClass}>
                    {t("ai_campaign_plan_variables", "What fills the blanks")}
                  </Label>
                  <ul className="rounded-lg border border-slate-200 dark:border-(--card-border-color) divide-y divide-slate-200 dark:divide-(--card-border-color)">
                    {summary.variables.map((v) => (
                      <li key={v.key} className="flex items-start justify-between gap-3 px-4 py-2.5">
                        <code className="text-xs font-bold text-primary shrink-0">{`{{${v.key}}}`}</code>
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 text-right">
                          {v.label}
                          {!v.per_contact ? (
                            <span className="block text-[10px] text-slate-400 font-semibold">
                              {t("ai_campaign_plan_same_for_all", "same for everyone")}
                            </span>
                          ) : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {warnings.length ? (
                <div className="rounded-lg border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-4 space-y-1.5">
                  <p className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-2">
                    <AlertTriangle size={14} />
                    {t("ai_campaign_plan_check", "Check these before you create it")}
                  </p>
                  <ul className="list-disc ml-5 space-y-1">
                    {warnings.map((w, i) => (
                      <li key={i} className="text-xs text-amber-700 dark:text-amber-200/80 font-medium">{w}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-start gap-2">
                <Info size={14} className="text-primary mt-0.5 shrink-0" />
                {t(
                  "ai_campaign_plan_nothing_sent",
                  "Nothing has been created or sent. The wizard opens with this filled in — change anything, then press Create yourself.",
                )}
              </p>
            </div>
          )}

          {error ? (
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-start gap-2">
              <AlertTriangle size={14} className="mt-0.5 shrink-0" />
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 p-4 sm:p-6 pt-0! border-t border-slate-100 dark:border-(--card-border-color)">
          <Button variant="outline" onClick={onClose} className="h-11 font-semibold">
            {t("cancel", "Cancel")}
          </Button>

          {plan ? (
            <>
              <Button variant="outline" onClick={() => { setPlan(null); setError(null); }} className="h-11 font-semibold">
                {t("ai_campaign_plan_change_brief", "Change the brief")}
              </Button>
              {plan.needs_template ? (
                <Button onClick={openTemplateBuilder} className="h-11 font-bold gap-2">
                  {t("ai_campaign_plan_create_template", "Create this template")}
                  <ArrowRight size={16} />
                </Button>
              ) : (
                <Button onClick={openInWizard} className="h-11 font-bold gap-2">
                  {t("ai_campaign_plan_open", "Open in the wizard")}
                  <ArrowRight size={16} />
                </Button>
              )}
            </>
          ) : (
            <Button onClick={run} disabled={isLoading} className="h-11 font-bold gap-2">
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {isLoading
                ? t("ai_campaign_plan_working", "Planning…")
                : t("ai_campaign_plan_generate", "Plan the campaign")}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AiCampaignPlanDialog;
