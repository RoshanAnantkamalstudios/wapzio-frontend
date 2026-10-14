/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import Image from "next/image";
import { Button } from "@/src/elements/ui/button";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { cn } from "@/src/lib/utils";
import { AI_IMAGE_ASPECTS, AI_IMAGE_STYLES } from "@/src/data/facebook";
import { useGenerateFbAdImageMutation } from "@/src/redux/api/facebookApi";
import { AlertTriangle, Check, ImageIcon, Loader2, Sparkles } from "lucide-react";

/**
 * An ad picture drawn by an AI image model — the tenant's own Google or
 * OpenAI model, or the platform's fallback key when theirs writes text only.
 *
 * The picture is stored like an uploaded one and handed to the form as an
 * image URL, so publishing and Meta's preview treat it like any other.
 * Words are kept out of the image on purpose: the headline carries them,
 * and Meta reads whatever is drawn in.
 */

interface AiImageDialogProps {
  open: boolean;
  onClose: () => void;
  defaults?: { product?: string; prompt?: string };
  onApply: (imageUrl: string) => void;
}

export const AiImageDialog: React.FC<AiImageDialogProps> = ({ open, onClose, defaults, onApply }) => {
  const { t } = useTranslation();
  // Mounted only while open (see Step3Ad), so the initial state is the
  // current defaults each time and nothing has to be reset in an effect.
  const [prompt, setPrompt] = useState(() => defaults?.prompt || defaults?.product || "");
  const [style, setStyle] = useState("photo");
  const [aspect, setAspect] = useState("square");
  const [result, setResult] = useState<{ image_url: string; provider?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generate, { isLoading }] = useGenerateFbAdImageMutation();

  const run = async () => {
    if (!prompt.trim()) {
      setError(t("ai_image_prompt_required", "Describe the picture first."));
      return;
    }
    setError(null);
    try {
      const response = await generate({ prompt, style, aspect, product: defaults?.product }).unwrap();
      if (!response?.data?.image_url) throw new Error(t("ai_image_failed", "The AI could not make the image. Try different words."));
      setResult(response.data);
    } catch (err: any) {
      setError(err?.data?.error || err?.message || t("ai_image_failed", "The AI could not make the image. Try different words."));
    }
  };

  const chip = (active: boolean) =>
    cn(
      "px-3 h-8 rounded-lg border text-xs font-bold transition-all",
      active
        ? "border-primary bg-primary/5 text-primary"
        : "border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg) text-slate-500 hover:border-slate-300",
    );

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-3xl! max-w-[calc(100%-2rem)]! gap-0! dark:bg-(--card-color) p-0! overflow-hidden border-none shadow rounded-lg flex flex-col max-h-[92vh]">
        <DialogHeader className="p-6 pb-4 bg-slate-50/50 dark:bg-(--card-color) gap-1">
          <DialogTitle className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Sparkles size={18} className="text-primary" />
            {t("ai_image_title", "Generate an image with AI")}
          </DialogTitle>
          <DialogDescription className="text-slate-500 font-medium">
            {t("ai_image_hint", "Describe the picture. Words, logos and prices stay out of it — the headline carries those.")}
          </DialogDescription>
        </DialogHeader>

        <div className="sm:p-6 p-4 pt-2! overflow-y-auto table-custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
            <div className="md:col-span-3 space-y-4">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("ai_image_prompt", "Describe the picture")} *</Label>
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={4}
                  placeholder={t("ai_image_prompt_placeholder", "e.g. a smiling shop owner holding a phone outside a small store, morning light")}
                  className="bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) resize-none text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("ai_image_style", "Style")}</Label>
                <div className="flex flex-wrap gap-2">
                  {AI_IMAGE_STYLES.map((s) => (
                    <button key={s.value} type="button" onClick={() => setStyle(s.value)} className={chip(style === s.value)}>{t(s.label)}</button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t("ai_image_aspect", "Shape")}</Label>
                <div className="flex flex-wrap gap-2">
                  {AI_IMAGE_ASPECTS.map((a) => (
                    <button key={a.value} type="button" onClick={() => setAspect(a.value)} className={chip(aspect === a.value)}>{t(a.label)}</button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <Button type="button" onClick={run} disabled={isLoading} className="h-10 rounded-lg font-bold text-xs gap-2 bg-primary text-white hover:bg-primary/90">
                  {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  {isLoading ? t("ai_image_generating", "Drawing… this takes 10–30 seconds.") : result ? t("ai_generate_again", "Generate again") : t("ai_generate", "Generate")}
                </Button>
                {error && (
                  <span className="inline-flex items-start gap-1.5 text-xs text-red-600 max-w-md">
                    <AlertTriangle size={14} className="shrink-0 mt-0.5" /> <span>{error}</span>
                  </span>
                )}
              </div>
            </div>

            <div className="md:col-span-2 flex flex-col gap-3">
              <div className="aspect-square w-full rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--page-body-bg) overflow-hidden flex items-center justify-center">
                {result?.image_url ? (
                  <Image src={result.image_url} alt="" width={512} height={512} unoptimized className="w-full h-full object-contain" />
                ) : isLoading ? (
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                ) : (
                  <ImageIcon size={36} className="text-slate-300" />
                )}
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={!result?.image_url}
                onClick={() => {
                  if (result?.image_url) {
                    onApply(result.image_url);
                    onClose();
                  }
                }}
                className="h-10 rounded-lg font-bold text-xs gap-1.5"
              >
                <Check size={14} /> {t("ai_use_image", "Use this image")}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AiImageDialog;
