/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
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
import { cn } from "@/src/lib/utils";
import { AI_COPY_TONES } from "@/src/data/facebook";
import { useGenerateFbAdCopyMutation } from "@/src/redux/api/facebookApi";
import { AlertTriangle, Check, Loader2, Sparkles } from "lucide-react";

/**
 * Ad copy written by the tenant's own AI model.
 *
 * A short brief in, three versions out — headline, primary text and
 * description, each within Meta's display limit and written for a WhatsApp
 * conversation, since that is what the button under the ad starts. The
 * client picks one and edits it like anything typed; nothing is sent to
 * Meta from here.
 */

export interface AiCopyVariant {
  headline: string;
  primary_text: string;
  description: string;
  shortened?: { headline?: boolean; primary_text?: boolean; description?: boolean };
}

interface AiCopyDialogProps {
  open: boolean;
  onClose: () => void;
  defaults?: { product?: string; page_name?: string; objective?: string; language?: string };
  onApply: (variant: AiCopyVariant) => void;
}

export const AiCopyDialog: React.FC<AiCopyDialogProps> = ({ open, onClose, defaults, onApply }) => {
  const { t } = useTranslation();
  // Mounted only while open (see Step3Ad), so the initial state is the
  // current defaults each time and nothing has to be reset in an effect.
  const [product, setProduct] = useState(() => defaults?.product || "");
  const [offer, setOffer] = useState("");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("friendly");
  const [language, setLanguage] = useState(() => defaults?.language || "English");
  const [variants, setVariants] = useState<AiCopyVariant[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [generate, { isLoading }] = useGenerateFbAdCopyMutation();

  const run = async () => {
    if (!product.trim()) {
      setError(t("ai_product_required", "Say what you are advertising first."));
      return;
    }
    setError(null);
    try {
      const result = await generate({
        product,
        offer,
        audience,
        tone,
        language,
        objective: defaults?.objective,
        page_name: defaults?.page_name,
        count: 3,
      }).unwrap();
      const rows = result?.data?.variants || [];
      if (!rows.length) throw new Error(t("ai_copy_failed", "The AI could not write the ad. Try again."));
      setVariants(rows);
    } catch (err: any) {
      setError(err?.data?.error || err?.message || t("ai_copy_failed", "The AI could not write the ad. Try again."));
    }
  };

  const fieldClass = "h-10 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)";

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-3xl! max-w-[calc(100%-2rem)]! gap-0! dark:bg-(--card-color) p-0! overflow-hidden border-none shadow rounded-lg flex flex-col max-h-[92vh]">
        <DialogHeader className="p-6 pb-4 bg-slate-50/50 dark:bg-(--card-color) gap-1">
          <DialogTitle className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Sparkles size={18} className="text-primary" />
            {t("ai_copy_title", "Write the ad with AI")}
          </DialogTitle>
          <DialogDescription className="text-slate-500 font-medium">
            {t("ai_copy_hint", "Say what you are advertising. You get three versions written for a WhatsApp conversation; pick one and edit it as you like.")}
          </DialogDescription>
        </DialogHeader>

        <div className="sm:p-6 p-4 pt-2! space-y-5 overflow-y-auto table-custom-scrollbar">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("ai_product", "What are you advertising?")} *</Label>
              <Input value={product} onChange={(e) => setProduct(e.target.value)} placeholder={t("ai_product_placeholder", "e.g. SEO package for small shops")} className={fieldClass} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("ai_offer", "Offer (optional)")}</Label>
              <Input value={offer} onChange={(e) => setOffer(e.target.value)} placeholder={t("ai_offer_placeholder", "e.g. 20% off in October")} className={fieldClass} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("ai_audience", "Who is it for? (optional)")}</Label>
              <Input value={audience} onChange={(e) => setAudience(e.target.value)} placeholder={t("ai_audience_placeholder", "e.g. shop owners in Nashik")} className={fieldClass} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("ai_tone", "Tone")}</Label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger className={fieldClass}><SelectValue /></SelectTrigger>
                <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                  {AI_COPY_TONES.map((o) => (
                    <SelectItem key={o.value} value={o.value} className="dark:hover:bg-(--table-hover) text-sm">{t(o.label)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("ai_language", "Language")}</Label>
              <Input value={language} onChange={(e) => setLanguage(e.target.value)} placeholder="English, Hindi, Marathi…" className={fieldClass} />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button type="button" onClick={run} disabled={isLoading} className="h-10 rounded-lg font-bold text-xs gap-2 bg-primary text-white hover:bg-primary/90">
              {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              {isLoading ? t("ai_generating", "Writing…") : variants.length ? t("ai_generate_again", "Generate again") : t("ai_generate", "Generate")}
            </Button>
            {error && (
              <span className="inline-flex items-center gap-1.5 text-xs text-red-600">
                <AlertTriangle size={14} /> {error}
              </span>
            )}
          </div>

          {variants.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {variants.map((v, i) => {
                const shortened = v.shortened && (v.shortened.headline || v.shortened.primary_text || v.shortened.description);
                return (
                  <div key={i} className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg) p-4 flex flex-col gap-2">
                    <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{v.headline}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap flex-1">{v.primary_text}</p>
                    {v.description && <p className="text-[11px] text-slate-400">{v.description}</p>}
                    <p className={cn("text-[10px] text-slate-400", shortened && "text-amber-600")}>
                      {v.headline.length}/40 · {v.primary_text.length}/125
                      {shortened ? ` · ${t("ai_shortened_note", "Shortened to fit Meta's limit.")}` : ""}
                    </p>
                    <Button type="button" variant="outline" size="sm" onClick={() => { onApply(v); onClose(); }} className="h-8 rounded-lg font-bold text-xs gap-1.5 mt-1">
                      <Check size={12} /> {t("ai_use_this", "Use this")}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AiCopyDialog;
