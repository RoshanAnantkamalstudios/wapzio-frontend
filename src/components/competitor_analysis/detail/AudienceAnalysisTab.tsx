import { TabsContent } from "@/src/elements/ui/tabs";
import { CompetitorReport } from "@/src/redux/api/competitorAnalysisApi";
import { Info, Users } from "lucide-react";

const Field = ({ label, value }: { label: string; value?: string }) => {
  if (!value) return null;
  return (
    <div className="bg-slate-50 dark:bg-(--page-body-bg) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-4">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{label}</p>
      <p className="text-sm font-semibold text-slate-800 dark:text-white mt-1">{value}</p>
    </div>
  );
};

const AudienceAnalysisTab = ({ report, active }: { report: CompetitorReport; active: boolean }) => {
  const audience = report.audience_analysis;

  return (
    <TabsContent active={active} className="space-y-4 focus:outline-none mt-0">
      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-5 sm:p-6 space-y-5">
        <div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Users size={16} className="text-primary" />
            Audience Analysis
          </h3>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-slate-400 dark:text-slate-500">
            <Info size={12} />
            AI-inferred based on ad messaging — not confirmed Meta targeting data.
          </div>
        </div>

        {!audience ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No audience analysis available yet.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <Field label="Primary Audience" value={audience.primary_audience} />
              <Field label="Secondary Audience" value={audience.secondary_audience} />
              <Field label="Business Type" value={audience.business_type} />
              <Field label="Desired Outcome" value={audience.desired_outcome} />
              <Field label="Buying Intent" value={audience.buying_intent} />
            </div>

            {audience.pain_points && audience.pain_points.length > 0 && (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">Pain Points</p>
                <ul className="space-y-1.5">
                  {audience.pain_points.map((point, i) => (
                    <li key={i} className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </TabsContent>
  );
};

export default AudienceAnalysisTab;
