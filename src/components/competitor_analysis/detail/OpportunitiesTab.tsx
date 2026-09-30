import { TabsContent } from "@/src/elements/ui/tabs";
import { CompetitorReport } from "@/src/redux/api/competitorAnalysisApi";
import { Target } from "lucide-react";

const OpportunitiesTab = ({ report, active }: { report: CompetitorReport; active: boolean }) => {
  const opportunities = report.opportunities || [];

  return (
    <TabsContent active={active} className="space-y-4 focus:outline-none mt-0">
      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-1">
          <Target size={16} className="text-primary" />
          Where You Can Beat {report.competitor_name}
        </h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-5">Opportunities identified from observed competitor patterns.</p>

        {opportunities.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No opportunities identified yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {opportunities.map((opportunity, i) => (
              <div key={i} className="border border-slate-200/60 dark:border-(--card-border-color) rounded-lg p-4 space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">Competitor heavily uses</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-white">{opportunity.competitor_pattern}</p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-primary mt-2">Opportunity</p>
                <p className="text-sm text-slate-700 dark:text-slate-300">{opportunity.opportunity}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </TabsContent>
  );
};

export default OpportunitiesTab;
