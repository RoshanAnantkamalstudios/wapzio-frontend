import { Badge } from "@/src/elements/ui/badge";
import { TabsContent } from "@/src/elements/ui/tabs";
import { CompetitorAd, CompetitorReport } from "@/src/redux/api/competitorAnalysisApi";
import { Tag } from "lucide-react";
import EvidenceStrip from "./EvidenceStrip";

const resolveAds = (adIds: string[], ads: CompetitorAd[]) =>
  adIds.map((id) => ads.find((a) => a._id === id)).filter((a): a is CompetitorAd => !!a);

// Urgency isn't a stored AI field on its own — it's derived, deterministically,
// from whether the same ads' already-detected persuasion techniques include
// Urgency/Scarcity. No new AI call, no fabricated claim.
const deriveUrgency = (adIds: string[], ads: CompetitorAd[]) => {
  const matched = resolveAds(adIds, ads);
  if (matched.length === 0) return "Unknown";
  const urgentCount = matched.filter((a) => {
    const techniques = a.analysis?.persuasion_techniques || [];
    return techniques.includes("Urgency") || techniques.includes("Scarcity");
  }).length;
  const ratio = urgentCount / matched.length;
  if (ratio >= 0.5) return "High";
  if (ratio > 0) return "Medium";
  return "Low";
};

const mostCommonCta = (adIds: string[], ads: CompetitorAd[]) => {
  const matched = resolveAds(adIds, ads);
  const counts = new Map<string, number>();
  matched.forEach((a) => {
    if (a.cta_text) counts.set(a.cta_text, (counts.get(a.cta_text) || 0) + 1);
  });
  let best = "";
  let bestCount = 0;
  counts.forEach((count, cta) => {
    if (count > bestCount) {
      best = cta;
      bestCount = count;
    }
  });
  return best;
};

const URGENCY_VARIANT: Record<string, "destructive" | "warning" | "outline"> = {
  High: "destructive",
  Medium: "warning",
  Low: "outline",
  Unknown: "outline",
};

const OfferAnalysisTab = ({ report, ads, active }: { report: CompetitorReport; ads: CompetitorAd[]; active: boolean }) => {
  const offers = (report.competitive_intelligence?.top_offers || []).filter((o) => o.offer);

  return (
    <TabsContent active={active} className="space-y-4 focus:outline-none mt-0">
      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-1">
          <Tag size={16} className="text-primary" />
          Top Offers
        </h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-5">Offers detected in ad copy — urgency is inferred from the same ads&apos; persuasion analysis.</p>

        {offers.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No offer analysis available yet.</p>
        ) : (
          <div className="space-y-4">
            {offers.map((offer) => {
              const urgency = deriveUrgency(offer.ad_ids, ads);
              const cta = mostCommonCta(offer.ad_ids, ads);
              return (
                <div key={offer.offer} className="border border-slate-200/60 dark:border-(--card-border-color) rounded-lg p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-800 dark:text-white">{offer.offer}</p>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Badge variant="outline">{offer.count} ads</Badge>
                      <Badge variant={URGENCY_VARIANT[urgency]}>{urgency} urgency</Badge>
                      {cta && <Badge variant="secondary">CTA: {cta}</Badge>}
                    </div>
                  </div>
                  <EvidenceStrip adIds={offer.ad_ids} ads={ads} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </TabsContent>
  );
};

export default OfferAnalysisTab;
