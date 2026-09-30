import { Badge } from "@/src/elements/ui/badge";
import { TabsContent } from "@/src/elements/ui/tabs";
import { CompetitorReport } from "@/src/redux/api/competitorAnalysisApi";
import { Sparkles } from "lucide-react";

const RecommendedAdIdeasTab = ({ report, active }: { report: CompetitorReport; active: boolean }) => {
  const ideas = report.recommended_ad_ideas || [];

  return (
    <TabsContent active={active} className="space-y-4 focus:outline-none mt-0">
      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-5">
          <Sparkles size={16} className="text-primary" />
          Recommended Ad Ideas
        </h3>

        {ideas.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No ad ideas generated yet.</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {ideas.map((idea, i) => (
              <div key={i} className="border border-slate-200/60 dark:border-(--card-border-color) rounded-lg p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-primary">{idea.ad_name || `Ad Idea #${String(i + 1).padStart(2, "0")}`}</p>
                  {idea.format && <Badge variant="outline">{idea.format}</Badge>}
                </div>
                {idea.hook && <p className="text-sm font-semibold text-slate-800 dark:text-white">&quot;{idea.hook}&quot;</p>}
                {idea.primary_text && <p className="text-xs text-slate-600 dark:text-slate-300">{idea.primary_text}</p>}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {idea.cta && <Badge variant="secondary">CTA: {idea.cta}</Badge>}
                  {idea.offer && <Badge variant="secondary">{idea.offer}</Badge>}
                  {idea.target_audience && <Badge variant="outline">{idea.target_audience}</Badge>}
                </div>
                {idea.reason && (
                  <p className="text-xs text-slate-400 dark:text-slate-500 pt-2 mt-1 border-t border-slate-100 dark:border-(--card-border-color)">
                    <span className="font-semibold">Why: </span>
                    {idea.reason}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </TabsContent>
  );
};

export default RecommendedAdIdeasTab;
