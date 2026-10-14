/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/src/elements/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { cn } from "@/src/lib/utils";
import { META_PREVIEW_FORMATS } from "@/src/data/facebook";
import { useGenerateFbAdMetaPreviewMutation, useLazyGetFbAdMetaPreviewQuery } from "@/src/redux/api/facebookApi";
import { AlertTriangle, Check, ExternalLink, Loader2 } from "lucide-react";

/**
 * Meta's own rendering of an ad, in the iframe Meta hosts.
 *
 * The step-3 panel is Wapzio's imitation. This asks Meta: for a published ad,
 * the creative Meta holds; for a draft, the creative built exactly as the
 * publish would build it. One request per format, remembered only while the
 * dialog is open — Meta's iframe links expire, and the draft may change.
 */

export interface MetaPreviewFrame {
  format: string;
  src: string;
  width: number | null;
  height: number | null;
}

interface MetaPreviewModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  /** A published ad: Meta renders what it holds. */
  adId?: string;
  /** A draft: the current form, as the publish would send it. Null when it cannot be rendered yet. */
  buildDraft?: () => FormData | null;
}

export const MetaPreviewModal: React.FC<MetaPreviewModalProps> = ({ open, onClose, title, adId, buildDraft }) => {
  const { t } = useTranslation();
  const [format, setFormat] = useState<string>(META_PREVIEW_FORMATS[0].value);
  const [frames, setFrames] = useState<Record<string, MetaPreviewFrame>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<string | null>(null);
  const [fetchAdPreview] = useLazyGetFbAdMetaPreviewQuery();
  const [generatePreview] = useGenerateFbAdMetaPreviewMutation();

  // Refs so the loader does not change identity with every answer or every
  // parent render, which would re-run the effect below for nothing. The
  // draft builder in particular is a fresh function on each wizard render.
  const framesRef = useRef(frames);
  framesRef.current = frames;
  const loadingRef = useRef(loading);
  loadingRef.current = loading;
  const buildDraftRef = useRef(buildDraft);
  buildDraftRef.current = buildDraft;

  // A fresh dialog each time it opens: the source may have changed.
  useEffect(() => {
    if (!open) return;
    setFrames({});
    setErrors({});
    setLoading(null);
    setFormat(META_PREVIEW_FORMATS[0].value);
  }, [open, adId]);

  const load = useCallback(
    async (fmt: string) => {
      if (framesRef.current[fmt] || loadingRef.current === fmt) return;
      setLoading(fmt);
      setErrors((prev) => {
        const next = { ...prev };
        delete next[fmt];
        return next;
      });
      try {
        let result: any;
        if (adId) {
          result = await fetchAdPreview({ adId, format: fmt }).unwrap();
        } else if (buildDraftRef.current) {
          const body = buildDraftRef.current();
          if (!body) throw new Error(t("meta_preview_not_ready", "Finish the ad first — Meta needs a page, an image and some text."));
          body.append("format", fmt);
          result = await generatePreview(body).unwrap();
        }
        if (result?.data?.src) {
          setFrames((prev) => ({ ...prev, [fmt]: result.data }));
        } else {
          throw new Error(result?.error || t("meta_preview_failed", "Meta did not return a preview."));
        }
      } catch (err: any) {
        setErrors((prev) => ({
          ...prev,
          [fmt]: err?.data?.error || err?.message || t("meta_preview_failed", "Meta did not return a preview."),
        }));
      } finally {
        setLoading((current) => (current === fmt ? null : current));
      }
    },
    [adId, fetchAdPreview, generatePreview, t],
  );

  useEffect(() => {
    if (open) load(format);
  }, [open, format, load]);

  const frame = frames[format];
  const error = errors[format];
  const isLoading = loading === format;

  // Meta's iframe tag understates its own size for some formats — Reels came
  // back as a thumbnail-sized frame with scrollbars round a full-size page.
  // The page inside lays itself out for a phone or a desktop feed, so the
  // frame is never smaller than that; larger than needed just leaves margin.
  const floor = format.includes("DESKTOP") ? [540, 720] : format.includes("STORY") || format.includes("REELS") ? [360, 680] : [360, 700];
  const frameWidth = Math.max(frame?.width || 0, floor[0]);
  const frameHeight = Math.max(frame?.height || 0, floor[1]);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-4xl! max-w-[calc(100%-2rem)]! gap-0! dark:bg-(--card-color) p-0! overflow-hidden border-none shadow rounded-lg flex flex-col max-h-[92vh]">
        <DialogHeader className="p-6 pb-4 bg-slate-50/50 dark:bg-(--card-color) gap-1">
          <DialogTitle className="text-xl font-bold text-slate-800 dark:text-white">
            {t("meta_preview_title", "Preview from Meta")}
          </DialogTitle>
          <DialogDescription className="text-slate-500 font-medium truncate">
            {title ? `${title} · ` : ""}
            {t("meta_preview_hint", "Rendered by Meta itself, exactly as people would see it.")}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col md:flex-row min-h-0 flex-1 overflow-hidden">
          <aside className="md:w-56 shrink-0 border-b md:border-b-0 md:border-r border-slate-100 dark:border-(--card-border-color) p-3 flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto table-custom-scrollbar">
            {META_PREVIEW_FORMATS.map((f) => {
              const active = format === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFormat(f.value)}
                  className={cn(
                    "flex items-center justify-between gap-2 text-left text-xs font-bold px-3 py-2 rounded-lg whitespace-nowrap transition-colors shrink-0",
                    active ? "bg-primary text-white" : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-(--table-hover)",
                  )}
                >
                  {t(`preview_format_${f.value.toLowerCase()}`, f.label)}
                  {frames[f.value] && !active && <Check size={12} className="opacity-50" />}
                </button>
              );
            })}
          </aside>

          <section className="flex-1 min-h-[420px] overflow-auto bg-slate-100 dark:bg-(--page-body-bg) flex items-start justify-center p-4 table-custom-scrollbar">
            {isLoading && (
              <div className="flex flex-col items-center gap-3 text-slate-500 text-sm mt-16">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                {t("meta_preview_loading", "Asking Meta to render it…")}
              </div>
            )}
            {!isLoading && error && (
              <div className="max-w-md mt-8 p-4 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 text-sm text-red-700 dark:text-red-300 space-y-3">
                <p className="flex items-start gap-2">
                  <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </p>
                <Button type="button" variant="outline" size="sm" onClick={() => load(format)} className="rounded-lg font-bold">
                  {t("try_again", "Try again")}
                </Button>
              </div>
            )}
            {!isLoading && !error && frame && (
              <iframe
                key={frame.src}
                src={frame.src}
                title={format}
                width={frameWidth}
                height={frameHeight}
                scrolling="yes"
                className="bg-white rounded-lg shadow-sm max-w-full shrink-0"
                style={{ border: "none", width: frameWidth, height: frameHeight }}
              />
            )}
          </section>
        </div>

        <div className="p-4 border-t border-slate-100 dark:border-(--card-border-color) flex items-center justify-between gap-3">
          {frame ? (
            <a
              href={frame.src}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              {t("open_in_new_tab", "Open in a new tab")}
              <ExternalLink size={13} />
            </a>
          ) : (
            <span />
          )}
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-lg h-10 font-semibold border-slate-200 dark:border-(--card-border-color) hover:bg-slate-100 dark:hover:bg-(--table-hover)"
          >
            {t("close", "Close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MetaPreviewModal;
