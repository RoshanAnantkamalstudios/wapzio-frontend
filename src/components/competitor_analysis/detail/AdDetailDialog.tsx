import { Badge } from "@/src/elements/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Progress } from "@/src/elements/ui/progress";
import { CompetitorAd } from "@/src/redux/api/competitorAnalysisApi";
import { ExternalLink } from "lucide-react";
import { ReactNode } from "react";

const formatDate = (value?: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })
    : "-";

const InfoRow = ({ label, value }: { label: string; value?: ReactNode }) => {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4 py-1.5 border-b border-slate-100 dark:border-(--card-border-color) last:border-0">
      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0">{label}</span>
      <span className="text-xs text-slate-800 dark:text-slate-200 text-right">{value}</span>
    </div>
  );
};

const ScoreBar = ({ label, value }: { label: string; value: number }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between">
      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</span>
      <span className="text-xs font-bold text-slate-800 dark:text-white">{value}/100</span>
    </div>
    <Progress value={value} />
  </div>
);

const AnalysisField = ({ label, value }: { label: string; value?: string }) => {
  if (!value) return null;
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">{label}</p>
      <p className="text-sm text-slate-700 dark:text-slate-300">{value}</p>
    </div>
  );
};

const AdDetailDialog = ({
  ad,
  open,
  onOpenChange,
}: {
  ad: CompetitorAd | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  if (!ad) return null;

  const image = ad.creative.images[0];
  const video = ad.creative.videos[0];
  const analysis = ad.analysis;
  const scores = analysis?.scores;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl! max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{ad.headline || "Ad Detail"}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: creative */}
          <div className="space-y-3">
            <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-(--card-border-color) bg-black/5 flex items-center justify-center">
              {ad.format === "video" && video ? (
                <video
                  src={video.hd_url || video.sd_url || undefined}
                  poster={video.preview_image_url}
                  controls
                  className="w-full h-auto max-h-100 object-contain bg-black"
                />
              ) : image?.original_url || image?.resized_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image.original_url || image.resized_url} alt={ad.headline || "Ad creative"} className="w-full h-auto max-h-100 object-contain" />
              ) : ad.thumbnail_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ad.thumbnail_url} alt={ad.headline || "Ad creative"} className="w-full h-auto max-h-100 object-contain" />
              ) : (
                <div className="h-64 w-full flex items-center justify-center text-slate-400 text-sm">No creative preview available</div>
              )}
            </div>
            {ad.primary_text && (
              <div className="bg-slate-50 dark:bg-(--page-body-bg) rounded-lg p-3 text-sm text-slate-700 dark:text-slate-300 max-h-32 overflow-y-auto whitespace-pre-wrap">
                {ad.primary_text}
              </div>
            )}
          </div>

          {/* Right: info + AI analysis */}
          <div className="space-y-5">
            <div className="bg-slate-50 dark:bg-(--page-body-bg) rounded-lg p-4 space-y-0.5">
              <InfoRow label="Format" value={<span className="capitalize">{ad.format}</span>} />
              <InfoRow
                label="Status"
                value={
                  <Badge variant={ad.status === "active" ? "success" : "outline"} className="capitalize">
                    {ad.status}
                  </Badge>
                }
              />
              <InfoRow label="Start Date" value={formatDate(ad.start_date)} />
              <InfoRow label="CTA" value={ad.cta_text} />
              <InfoRow label="Headline" value={ad.headline} />
              <InfoRow label="Library ID" value={ad.ad_archive_id} />
              {ad.collation_count > 1 && (
                <InfoRow label="Creative Reused" value={`${ad.collation_count} ads use this creative and text`} />
              )}
              <InfoRow
                label="Landing Page"
                value={
                  ad.landing_page_url ? (
                    <a href={ad.landing_page_url} target="_blank" rel="noopener noreferrer" className="text-primary inline-flex items-center gap-1 hover:underline">
                      View <ExternalLink size={11} />
                    </a>
                  ) : undefined
                }
              />
              <InfoRow
                label="Ad Library"
                value={
                  ad.ad_library_url ? (
                    <a href={ad.ad_library_url} target="_blank" rel="noopener noreferrer" className="text-primary inline-flex items-center gap-1 hover:underline">
                      View <ExternalLink size={11} />
                    </a>
                  ) : undefined
                }
              />
            </div>

            {analysis ? (
              <>
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">AI Analysis</h4>
                  <AnalysisField label="Hook" value={analysis.hook} />
                  <AnalysisField label="Hook Type" value={analysis.hook_type} />
                  <AnalysisField label="Core Message" value={analysis.core_message} />
                  <AnalysisField label="Target Audience" value={analysis.target_audience} />
                  <AnalysisField label="Pain Point" value={analysis.pain_point} />
                  <AnalysisField label="USP" value={analysis.usp} />
                  <AnalysisField label="Offer" value={analysis.offer} />
                  <AnalysisField label="Persuasion Techniques" value={analysis.persuasion_techniques?.join(", ")} />
                  <AnalysisField label="Emotional Trigger" value={analysis.emotional_trigger} />
                  <AnalysisField label="Creative Strategy" value={analysis.creative_strategy} />
                  <AnalysisField label="Funnel Stage" value={analysis.funnel_stage} />
                </div>

                {scores && (
                  <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-(--card-border-color)">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">AI Qualitative Scores</h4>
                      <span className="text-sm font-bold text-primary">{scores.overall}/100</span>
                    </div>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed">
                      These are AI qualitative craft scores, not real performance metrics. This is public Ad Library data — there is no CTR, ROAS or conversion data available, so these scores never represent actual ad performance.
                    </p>
                    <ScoreBar label="Hook Strength" value={scores.hook_strength} />
                    <ScoreBar label="Offer Strength" value={scores.offer_strength} />
                    <ScoreBar label="CTA Strength" value={scores.cta_strength} />
                    <ScoreBar label="Creative Strength" value={scores.creative_strength} />
                    <ScoreBar label="Persuasion" value={scores.persuasion} />
                  </div>
                )}
              </>
            ) : (
              <div className="bg-slate-50 dark:bg-(--page-body-bg) rounded-lg p-4 text-sm text-slate-500 dark:text-slate-400">
                AI analysis is not available for this ad yet. Connect a model under AI Settings, then use Refresh Analysis.
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdDetailDialog;
