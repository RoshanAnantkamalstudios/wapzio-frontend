"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { TabsContent } from "@/src/elements/ui/tabs";
import { CompetitorAd } from "@/src/redux/api/competitorAnalysisApi";
import { Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import AdCard from "./AdCard";
import AdDetailDialog from "./AdDetailDialog";

type FilterKey = "all" | "active" | "inactive" | "video" | "image" | "carousel" | "new" | "long_running";
type SortKey = "newest" | "oldest" | "longest_running" | "format" | "cta" | "offer";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "inactive", label: "Inactive" },
  { key: "video", label: "Video" },
  { key: "image", label: "Image" },
  { key: "carousel", label: "Carousel" },
  { key: "new", label: "New" },
  { key: "long_running", label: "Long Running" },
];

// Mirrors the backend's default long-running threshold (competitor-ads-normalizer.service.js).
const LONG_RUNNING_DAYS = 30;

const AdLibraryTab = ({ ads, adsLoading, active }: { ads: CompetitorAd[]; adsLoading: boolean; active: boolean }) => {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [selectedAd, setSelectedAd] = useState<CompetitorAd | null>(null);

  const filtered = useMemo(() => {
    return ads.filter((ad) => {
      switch (filter) {
        case "active":
          return ad.status === "active";
        case "inactive":
          return ad.status === "inactive";
        case "video":
          return ad.format === "video";
        case "image":
          return ad.format === "image";
        case "carousel":
          return ad.format === "carousel";
        case "new":
          return ad.is_new;
        case "long_running":
          return ad.active_duration_days >= LONG_RUNNING_DAYS;
        default:
          return true;
      }
    });
  }, [ads, filter]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    switch (sort) {
      case "oldest":
        return list.sort((a, b) => new Date(a.start_date || 0).getTime() - new Date(b.start_date || 0).getTime());
      case "longest_running":
        return list.sort((a, b) => b.active_duration_days - a.active_duration_days);
      case "format":
        return list.sort((a, b) => a.format.localeCompare(b.format));
      case "cta":
        return list.sort((a, b) => (a.cta_text || "").localeCompare(b.cta_text || ""));
      case "offer":
        return list.sort((a, b) => (a.analysis?.offer || "").localeCompare(b.analysis?.offer || ""));
      case "newest":
      default:
        return list.sort((a, b) => new Date(b.start_date || 0).getTime() - new Date(a.start_date || 0).getTime());
    }
  }, [filtered, sort]);

  return (
    <TabsContent active={active} className="space-y-5 focus:outline-none mt-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-full border transition-colors cursor-pointer ${
                filter === f.key
                  ? "bg-primary text-white border-primary"
                  : "bg-white dark:bg-(--card-color) text-slate-500 dark:text-slate-400 border-slate-200 dark:border-(--card-border-color) hover:bg-slate-50 dark:hover:bg-(--table-hover)"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
          <SelectTrigger className="h-10 w-full sm:w-48 bg-white dark:bg-(--card-color) border-slate-200 dark:border-(--card-border-color)">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="oldest">Oldest</SelectItem>
            <SelectItem value="longest_running">Longest Running</SelectItem>
            <SelectItem value="format">Format</SelectItem>
            <SelectItem value="cta">CTA</SelectItem>
            <SelectItem value="offer">Offer</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {adsLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
        </div>
      ) : sorted.length === 0 ? (
        <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No ads match this filter.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {sorted.map((ad) => (
            <AdCard key={ad._id} ad={ad} onView={() => setSelectedAd(ad)} />
          ))}
        </div>
      )}

      <AdDetailDialog ad={selectedAd} open={!!selectedAd} onOpenChange={(open) => !open && setSelectedAd(null)} />
    </TabsContent>
  );
};

export default AdLibraryTab;
