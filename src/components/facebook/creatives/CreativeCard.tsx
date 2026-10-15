"use client";

import React from "react";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { cn } from "@/src/lib/utils";
import { getResolvedImageUrl } from "@/src/utils/image";
import { Images, PlayCircle, Sparkles } from "lucide-react";

/**
 * One saved creative, as a card: the picture (or the first carousel card,
 * or a video tile), the headline, a line of the text, and what it is. Used
 * by the library page and by the picker on step 3, so both show a creative
 * the same way.
 */

export interface SavedCreative {
  _id: string;
  name: string;
  creative_type: "IMAGE" | "VIDEO" | "CAROUSEL";
  ad_creative: {
    title?: string;
    body?: string;
    description?: string;
    image_url?: string | null;
    video_url?: string | null;
    carousel_cards?: { headline?: string; image_url?: string | null }[];
  };
  status: "draft" | "ready" | "archived";
  source: "wizard" | "ai" | "ad" | "library";
  tags?: string[];
  used_count?: number;
  last_used_at?: string | null;
  updated_at?: string;
  created_at?: string;
}

export const STATUS_STYLE: Record<string, string> = {
  ready: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  draft: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  archived: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
};

export const creativeThumb = (c: SavedCreative): string => {
  const a = c.ad_creative || {};
  if (c.creative_type === "CAROUSEL") {
    const first = (a.carousel_cards || []).find((card) => card?.image_url);
    return first?.image_url ? getResolvedImageUrl(first.image_url) : "";
  }
  if (c.creative_type === "VIDEO") return a.image_url ? getResolvedImageUrl(a.image_url) : "";
  return a.image_url ? getResolvedImageUrl(a.image_url) : "";
};

interface CreativeCardProps {
  creative: SavedCreative;
  selected?: boolean;
  onClick?: () => void;
  /** Rendered bottom-right; the library puts its menu here. */
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export const CreativeCard: React.FC<CreativeCardProps> = ({ creative, selected, onClick, actions, footer, className }) => {
  const { t } = useTranslation();
  const thumb = creativeThumb(creative);
  const a = creative.ad_creative || {};
  const cards = creative.creative_type === "CAROUSEL" ? (a.carousel_cards || []).length : 0;
  const statusLabel =
    creative.status === "ready"
      ? t("creative_ready", "Ready")
      : creative.status === "draft"
        ? t("creative_draft", "Draft")
        : t("creative_archived", "Archived");
  const typeLabel =
    creative.creative_type === "VIDEO"
      ? t("video", "Video")
      : creative.creative_type === "CAROUSEL"
        ? t("carousel", "Carousel")
        : t("image", "Image");

  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl border bg-white dark:bg-(--card-color) transition-all",
        "border-slate-200 dark:border-(--card-border-color)",
        onClick && "cursor-pointer hover:shadow-md hover:-translate-y-0.5",
        selected && "border-primary ring-2 ring-primary/20",
        className,
      )}
    >
      <div className="relative aspect-[4/3] bg-slate-100 dark:bg-(--page-body-bg) overflow-hidden">
        {thumb ? (
          <Image src={thumb} alt="" fill unoptimized sizes="320px" className="object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-300 dark:text-slate-600">
            {creative.creative_type === "VIDEO" ? <PlayCircle size={40} /> : <Images size={40} />}
          </div>
        )}
        {creative.creative_type === "VIDEO" && thumb && (
          <div className="absolute inset-0 flex items-center justify-center text-white/90 drop-shadow">
            <PlayCircle size={36} />
          </div>
        )}
        <div className="absolute left-2 top-2 flex gap-1">
          <span className="rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
            {typeLabel}
            {cards ? ` · ${cards}` : ""}
          </span>
          {creative.source === "ai" && (
            <span className="inline-flex items-center gap-0.5 rounded-md bg-violet-600/85 px-1.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
              <Sparkles size={10} /> AI
            </span>
          )}
        </div>
        <span className={cn("absolute right-2 top-2 rounded-md px-1.5 py-0.5 text-[10px] font-bold backdrop-blur-sm", STATUS_STYLE[creative.status] || STATUS_STYLE.ready)}>
          {statusLabel}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate" title={creative.name}>
          {creative.name}
        </p>
        {a.title && a.title !== creative.name && (
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">{a.title}</p>
        )}
        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 min-h-[2.1em]">
          {a.body || t("creative_no_text", "No text yet")}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <span className="text-[10px] text-slate-400 whitespace-nowrap">
            {creative.used_count
              ? t("creative_used_times", "Used {{count}}×", { count: creative.used_count })
              : t("creative_unused", "Not used yet")}
          </span>
          {actions}
        </div>
        {footer}
      </div>
    </div>
  );
};

export default CreativeCard;
