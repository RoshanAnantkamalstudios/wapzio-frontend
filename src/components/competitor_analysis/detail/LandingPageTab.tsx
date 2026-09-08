import { Badge } from "@/src/elements/ui/badge";
import { TabsContent } from "@/src/elements/ui/tabs";
import { CompetitorAd, CompetitorReport, MessageMatch } from "@/src/redux/api/competitorAnalysisApi";
import { ExternalLink, Link2 } from "lucide-react";
import EvidenceStrip from "./EvidenceStrip";

const MATCH_VARIANT: Record<MessageMatch, "success" | "warning" | "destructive"> = {
  HIGH: "success",
  MEDIUM: "warning",
  LOW: "destructive",
};

const LandingPageTab = ({ report, ads, active }: { report: CompetitorReport; ads: CompetitorAd[]; active: boolean }) => {
  const pages = report.landing_pages || [];

  return (
    <TabsContent active={active} className="space-y-4 focus:outline-none mt-0">
      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-1">
          <Link2 size={16} className="text-primary" />
          Landing Page Analysis
        </h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-5">Message match between ad copy and the landing page it links to, for the most-used landing pages.</p>

        {pages.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No landing page analysis available yet.</p>
        ) : (
          <div className="space-y-4">
            {pages.map((page) => (
              <div key={page.url} className="border border-slate-200/60 dark:border-(--card-border-color) rounded-lg p-4 space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <a href={page.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-primary inline-flex items-center gap-1 hover:underline break-all">
                    {page.url} <ExternalLink size={12} className="shrink-0" />
                  </a>
                  <Badge variant={MATCH_VARIANT[page.message_match]}>Message Match: {page.message_match}</Badge>
                </div>
                {page.reasoning && <p className="text-sm text-slate-600 dark:text-slate-300">{page.reasoning}</p>}
                <p className="text-xs text-slate-400 dark:text-slate-500">Used by {page.ad_ids.length} ad(s)</p>
                <EvidenceStrip adIds={page.ad_ids} ads={ads} />
              </div>
            ))}
          </div>
        )}
      </div>
    </TabsContent>
  );
};

export default LandingPageTab;
