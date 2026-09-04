import { Badge } from "@/src/elements/ui/badge";
import { Campaign } from "@/src/types/components";
import { cn, formatDateTime } from "@/src/utils";
import { ShieldCheck, ShieldAlert, ShieldQuestion } from "lucide-react";

/*
 * What the pre-send compliance gate saw the last time this campaign dispatched
 * (04 §5). Nothing renders if no snapshot exists yet — a campaign created before
 * the gate shipped, or one that has never actually been sent, has none, and
 * showing an empty card would read as a fault rather than as "not sent yet".
 */
export const OverviewComplianceGate = ({ campaign }: { campaign: Campaign }) => {
  const snapshot = campaign.compliance_snapshot;
  if (!snapshot) return null;

  const outcomeStyle =
    snapshot.outcome === "blocked"
      ? "bg-red-50 text-red-600 border-red-200 dark:bg-red-950/30 dark:border-red-900/50"
      : snapshot.outcome === "pass_with_drops"
        ? "bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/30 dark:border-amber-900/50"
        : "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900/50";

  const OutcomeIcon =
    snapshot.outcome === "blocked"
      ? ShieldAlert
      : snapshot.outcome === "pass_with_drops"
        ? ShieldQuestion
        : ShieldCheck;

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-black text-slate-500 dark:text-slate-400">
        Compliance Check
      </h3>
      <div className="bg-white dark:bg-(--card-color) rounded-xl border border-slate-200/60 dark:border-(--card-border-color) shadow-sm p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <OutcomeIcon size={18} className={cn(
              snapshot.outcome === "blocked" ? "text-red-500" :
              snapshot.outcome === "pass_with_drops" ? "text-amber-500" : "text-emerald-500"
            )} />
            <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Evaluated {formatDateTime(snapshot.evaluated_at)}
            </span>
          </div>
          <Badge
            variant="outline"
            className={cn(
              "uppercase font-black text-[9px] px-2.5 py-0.5 rounded-md border",
              outcomeStyle,
            )}
          >
            {snapshot.outcome.replace(/_/g, " ")}
          </Badge>
        </div>

        {snapshot.outcome === "blocked" && snapshot.block_reason && (
          <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 rounded-lg px-3 py-2">
            {snapshot.block_reason}
          </p>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t dark:border-(--card-border-color)">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase">Audience</p>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {snapshot.audience_final} / {snapshot.audience_total}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase">Suppressed</p>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {snapshot.audience_suppressed}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase">Opted out</p>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {snapshot.audience_opted_out}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase">Quality</p>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {snapshot.quality_rating || "Not reported"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <Badge
            variant="outline"
            className={cn(
              "font-bold text-[10px] px-2 py-0.5 rounded-md border",
              snapshot.client_affirmation
                ? "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900/50"
                : "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:border-slate-700",
            )}
          >
            {snapshot.client_affirmation ? "Consent affirmed" : "Consent not affirmed"}
          </Badge>
          <Badge
            variant="outline"
            className={cn(
              "font-bold text-[10px] px-2 py-0.5 rounded-md border",
              snapshot.no_children_affirmation
                ? "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900/50"
                : "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:border-slate-700",
            )}
          >
            {snapshot.no_children_affirmation ? "No-children affirmed" : "No-children not affirmed"}
          </Badge>
        </div>
      </div>
    </div>
  );
};
