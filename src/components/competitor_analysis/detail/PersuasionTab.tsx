import { Badge } from "@/src/elements/ui/badge";
import { TabsContent } from "@/src/elements/ui/tabs";
import { CompetitorAd, CompetitorReport } from "@/src/redux/api/competitorAnalysisApi";
import { Brain } from "lucide-react";
import EvidenceStrip from "./EvidenceStrip";

const PersuasionTab = ({ report, ads, active }: { report: CompetitorReport; ads: CompetitorAd[]; active: boolean }) => {
  const techniques = report.competitive_intelligence?.top_persuasion || [];

  return (
    <TabsContent active={active} className="space-y-4 focus:outline-none mt-0">
      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-5">
          <Brain size={16} className="text-primary" />
          Persuasion Techniques
        </h3>

        {techniques.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No persuasion analysis available yet.</p>
        ) : (
          <div className="space-y-4">
            {techniques.map((technique) => (
              <div key={technique.technique} className="border border-slate-200/60 dark:border-(--card-border-color) rounded-lg p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <Badge variant="secondary">{technique.technique}</Badge>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Detected in {technique.count} ads</span>
                </div>
                {technique.example_copy && <p className="text-sm text-slate-700 dark:text-slate-300 italic">&quot;{technique.example_copy}&quot;</p>}
                <EvidenceStrip adIds={technique.ad_ids} ads={ads} />
              </div>
            ))}
          </div>
        )}
      </div>
    </TabsContent>
  );
};

export default PersuasionTab;
