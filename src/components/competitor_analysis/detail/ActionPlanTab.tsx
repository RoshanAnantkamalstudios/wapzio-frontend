import { TabsContent } from "@/src/elements/ui/tabs";
import { CompetitorReport } from "@/src/redux/api/competitorAnalysisApi";
import { ListChecks } from "lucide-react";

const ActionPlanTab = ({ report, active }: { report: CompetitorReport; active: boolean }) => {
  const plan = [...(report.action_plan || [])].sort((a, b) => a.day - b.day);

  return (
    <TabsContent active={active} className="space-y-4 focus:outline-none mt-0">
      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-5">
          <ListChecks size={16} className="text-primary" />
          Recommended Action Plan
        </h3>

        {plan.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No action plan generated yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {plan.map((day) => (
              <div key={day.day} className="border border-slate-200/60 dark:border-(--card-border-color) rounded-lg p-4">
                <p className="text-xs font-bold text-primary mb-2">DAY {day.day}</p>
                <ul className="space-y-1.5">
                  {day.tasks.map((task, i) => (
                    <li key={i} className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                      {task}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </TabsContent>
  );
};

export default ActionPlanTab;
