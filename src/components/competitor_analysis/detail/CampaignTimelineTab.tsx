import { Badge } from "@/src/elements/ui/badge";
import { TabsContent } from "@/src/elements/ui/tabs";
import { CompetitorReport } from "@/src/redux/api/competitorAnalysisApi";
import { History } from "lucide-react";

const CampaignTimelineTab = ({ report, active }: { report: CompetitorReport; active: boolean }) => {
  const timeline = report.competitive_intelligence?.campaign_timeline || [];

  return (
    <TabsContent active={active} className="space-y-4 focus:outline-none mt-0">
      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-1">
          <History size={16} className="text-primary" />
          Observed Campaign Pattern
        </h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">
          Based on real ad start dates only — not confirmed campaign groupings or IDs from Meta.
        </p>

        {timeline.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No timeline data available yet.</p>
        ) : (
          <div className="relative pl-5 space-y-5 before:absolute before:left-1.5 before:top-1 before:bottom-1 before:w-px before:bg-slate-200 dark:before:bg-(--card-border-color)">
            {timeline.map((entry) => (
              <div key={entry.ad_id} className="relative">
                <span className="absolute -left-5 top-1 w-3 h-3 rounded-full bg-primary border-2 border-white dark:border-(--card-color)" />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-800 dark:text-white">
                    {new Date(entry.start_date).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                  <Badge variant="outline" className="capitalize">{entry.format}</Badge>
                  {entry.cta_text && <Badge variant="secondary">{entry.cta_text}</Badge>}
                  {entry.is_new && <Badge variant="info">New</Badge>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </TabsContent>
  );
};

export default CampaignTimelineTab;
