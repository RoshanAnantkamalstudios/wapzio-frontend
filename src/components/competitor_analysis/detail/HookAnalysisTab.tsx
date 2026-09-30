import { Badge } from "@/src/elements/ui/badge";
import { TabsContent } from "@/src/elements/ui/tabs";
import { CompetitorAd, CompetitorReport } from "@/src/redux/api/competitorAnalysisApi";
import { Lightbulb } from "lucide-react";
import EvidenceStrip from "./EvidenceStrip";

const HookAnalysisTab = ({ report, ads, active }: { report: CompetitorReport; ads: CompetitorAd[]; active: boolean }) => {
  const hooks = report.competitive_intelligence?.top_hooks || [];

  return (
    <TabsContent active={active} className="space-y-4 focus:outline-none mt-0">
      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-1">
          <Lightbulb size={16} className="text-primary" />
          Top Hooks
        </h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-5">Hooks grouped by type, detected in ad copy across all analyzed ads.</p>

        {hooks.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No hook analysis available yet.</p>
        ) : (
          <div className="space-y-4">
            {hooks.map((hook, i) => (
              <div key={hook.hook_type} className="border border-slate-200/60 dark:border-(--card-border-color) rounded-lg p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500">#{i + 1}</span>
                    <Badge variant="secondary">{hook.hook_type}</Badge>
                  </div>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Detected in {hook.count} of {ads.length} ads</span>
                </div>
                {hook.example_hook && <p className="text-sm text-slate-700 dark:text-slate-300 italic">&quot;{hook.example_hook}&quot;</p>}
                <EvidenceStrip adIds={hook.ad_ids} ads={ads} />
              </div>
            ))}
          </div>
        )}
      </div>
    </TabsContent>
  );
};

export default HookAnalysisTab;
