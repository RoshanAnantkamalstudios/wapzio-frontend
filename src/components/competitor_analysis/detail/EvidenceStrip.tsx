"use client";

import { CompetitorAd } from "@/src/redux/api/competitorAnalysisApi";
import { useState } from "react";
import AdDetailDialog from "./AdDetailDialog";

const MAX_VISIBLE = 5;

// Every AI-derived claim (hooks, offers, persuasion techniques, creative
// patterns, ...) should be traceable back to the real ads it came from —
// spec §20. Clicking a thumbnail reuses the existing AdDetailDialog rather
// than duplicating that view.
const EvidenceStrip = ({ adIds, ads }: { adIds: string[]; ads: CompetitorAd[] }) => {
  const [selectedAd, setSelectedAd] = useState<CompetitorAd | null>(null);

  const matched = adIds
    .map((id) => ads.find((a) => a._id === id))
    .filter((a): a is CompetitorAd => !!a);

  if (matched.length === 0) return null;

  const visible = matched.slice(0, MAX_VISIBLE);
  const remaining = matched.length - visible.length;

  return (
    <div className="flex items-center gap-1.5 pt-1">
      {visible.map((ad) => (
        <button
          key={ad._id}
          type="button"
          onClick={() => setSelectedAd(ad)}
          className="w-9 h-9 rounded-md overflow-hidden border border-slate-200 dark:border-(--card-border-color) shrink-0 hover:ring-2 hover:ring-primary transition-all cursor-pointer"
          title={ad.headline || ad.primary_text || "View ad"}
        >
          {ad.thumbnail_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={ad.thumbnail_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-slate-100 dark:bg-(--table-hover)" />
          )}
        </button>
      ))}
      {remaining > 0 && <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 ml-1">+{remaining} more</span>}

      <AdDetailDialog ad={selectedAd} open={!!selectedAd} onOpenChange={(open) => !open && setSelectedAd(null)} />
    </div>
  );
};

export default EvidenceStrip;
