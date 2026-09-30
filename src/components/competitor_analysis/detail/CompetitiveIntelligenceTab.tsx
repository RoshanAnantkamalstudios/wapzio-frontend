import { TabsContent } from "@/src/elements/ui/tabs";
import { CompetitorReport } from "@/src/redux/api/competitorAnalysisApi";
import { Crown } from "lucide-react";

const Highlight = ({ label, value, evidence }: { label: string; value?: string; evidence?: string }) => {
  if (!value) return null;
  return (
    <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-4">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{label}</p>
      <p className="text-base font-bold text-slate-800 dark:text-white mt-1">{value}</p>
      {evidence && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{evidence}</p>}
    </div>
  );
};

const CompetitiveIntelligenceTab = ({ report, active }: { report: CompetitorReport; active: boolean }) => {
  const ci = report.competitive_intelligence;
  const totalAds = report.stats?.total_ads || 0;
  const topOffer = ci?.top_offers?.[0];
  const topCta = ci?.cta_frequency?.[0];
  const topFormatEntry = ci?.top_creative_patterns?.[0];
  const topHook = ci?.top_hooks?.[0];
  const longRunning = report.stats?.long_running_ads;

  return (
    <TabsContent active={active} className="space-y-4 focus:outline-none mt-0">
      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-1">
          <Crown size={16} className="text-primary" />
          Competitive Intelligence
        </h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-5">The single most-used pattern in each category, with real counts from this scan.</p>

        {!ci ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No competitive intelligence available yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <Highlight label="Most Used Offer" value={topOffer?.offer} evidence={topOffer ? `Used in ${topOffer.count} of ${totalAds} ads` : undefined} />
            <Highlight label="Most Common CTA" value={topCta?.cta_text} evidence={topCta ? `${topCta.count} of ${totalAds} ads` : undefined} />
            <Highlight label="Most Common Format" value={topFormatEntry?.pattern} evidence={topFormatEntry ? `${topFormatEntry.count} of ${totalAds} ads` : undefined} />
            <Highlight label="Repeated Hook Pattern" value={topHook?.hook_type} evidence={topHook ? `${topHook.count} of ${totalAds} ads` : undefined} />
            <Highlight label="Long-running Creatives" value={longRunning !== undefined ? String(longRunning) : undefined} evidence="Active 30+ days" />
            <Highlight label="Landing Pages Observed" value={report.landing_pages ? String(report.landing_pages.length) : undefined} evidence="Unique URLs analyzed" />
          </div>
        )}
      </div>
    </TabsContent>
  );
};

export default CompetitiveIntelligenceTab;
