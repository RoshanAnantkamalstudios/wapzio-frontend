import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { CompetitorAd } from "@/src/redux/api/competitorAnalysisApi";
import { Facebook, Instagram, Play } from "lucide-react";

// Facebook CDN hostnames rotate per-request (confirmed against live scrapes —
// see competitor-ads-normalizer.service.js on the backend), so these are
// always arbitrary/unpredictable external hosts. A plain <img>/<video> avoids
// any dependency on next/image's remote-host allowlist.

const formatDate = (value?: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })
    : "-";

const AdCard = ({ ad, onView }: { ad: CompetitorAd; onView: () => void }) => {
  const title = ad.headline || ad.primary_text;

  return (
    <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) overflow-hidden flex flex-col">
      {/* Page header — mirrors Meta's own Ad Library card ("Page name · Sponsored") */}
      <div className="flex items-center gap-2 px-3.5 pt-3 pb-2">
        <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
          {(ad.page_name || "?").charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{ad.page_name || "Unknown Page"}</p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500">Sponsored</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {ad.platform?.includes("FACEBOOK") && <Facebook size={12} className="text-slate-300 dark:text-slate-600" />}
          {ad.platform?.includes("INSTAGRAM") && <Instagram size={12} className="text-slate-300 dark:text-slate-600" />}
        </div>
      </div>

      <div className="relative aspect-square bg-slate-100 dark:bg-(--table-hover)">
        {ad.thumbnail_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ad.thumbnail_url} alt={title || "Ad creative"} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300 text-xs font-medium">No preview</div>
        )}

        {ad.format === "video" && (
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
            <div className="w-11 h-11 rounded-full bg-white/25 backdrop-blur-sm flex items-center justify-center border border-white/50">
              <Play size={18} className="text-white ml-0.5" fill="white" />
            </div>
          </div>
        )}

        <div className="absolute top-2 left-2 flex gap-1.5">
          <Badge variant={ad.status === "active" ? "success" : "outline"} className="capitalize bg-white/90! dark:bg-black/60!">
            {ad.status}
          </Badge>
          {ad.is_new && (
            <Badge variant="info" className="bg-white/90! dark:bg-black/60!">
              New
            </Badge>
          )}
        </div>
        <div className="absolute top-2 right-2">
          <Badge variant="outline" className="capitalize bg-white/90! dark:bg-black/60!">
            {ad.format}
          </Badge>
        </div>
      </div>

      <div className="p-3.5 flex flex-col gap-1.5 flex-1">
        <p className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2 min-h-10">{title || "—"}</p>

        <p className="text-[11px] text-slate-500 dark:text-slate-400">Started running on {formatDate(ad.start_date)}</p>

        {ad.collation_count > 1 && (
          <p className="text-[11px] font-semibold text-primary">{ad.collation_count} ads use this creative and text</p>
        )}

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="truncate">{ad.cta_text ? `CTA: ${ad.cta_text}` : "No CTA"}</span>
        </div>

        <p className="text-[10px] text-slate-300 dark:text-slate-600 truncate">Library ID: {ad.ad_archive_id}</p>

        <Button variant="outline" size="sm" onClick={onView} className="w-full mt-1 text-xs font-semibold">
          View Analysis
        </Button>
      </div>
    </div>
  );
};

export default AdCard;
