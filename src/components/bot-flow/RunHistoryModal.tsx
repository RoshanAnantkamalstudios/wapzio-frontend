/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/src/elements/ui/alert-dialog";
import { Button } from "@/src/elements/ui/button";
import { cn } from "@/src/lib/utils";
import {
  useGetAutomationExecutionQuery,
  useGetAutomationExecutionsQuery,
} from "@/src/redux/api/automationApi";
import { useAppSelector } from "@/src/redux/hooks";
import { History, RefreshCw, Sparkles, X } from "lucide-react";
import AiAgentPanel from "./AiAgentPanel";
import { useMemo, useState } from "react";

import { ExecutionLogs } from "./ExecutionLogs";

interface RunHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  flowId: string;
  flowName?: string;
}

const STATUS_STYLES: Record<string, string> = {
  success: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400",
  failed: "bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400",
  waiting: "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400",
  running: "bg-sky-50 text-sky-600 dark:bg-sky-950/30 dark:text-sky-400",
  cancelled: "bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400",
};

export default function RunHistoryModal({
  isOpen,
  onClose,
  flowId,
  flowName,
}: RunHistoryModalProps) {
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Interpreting an execution log by eye is what took an afternoon for each of
  // the sixteen platform gaps. The builder reads the same log with the same
  // tools and says what it thinks.
  const [diagnosingId, setDiagnosingId] = useState<string | null>(null);

  const {
    data: listData,
    isFetching: isListFetching,
    refetch,
  } = useGetAutomationExecutionsQuery(
    { flowId, limit: 20, workspace_id: selectedWorkspace?._id },
    { skip: !isOpen || !flowId },
  );

  const executions = useMemo(() => listData?.data || [], [listData]);

  // Derived rather than stored, so the list defaults to the most recent run -
  // the one the author just triggered - without an effect writing state back.
  const activeId = useMemo(() => {
    if (selectedId && executions.some((e: any) => e._id === selectedId)) {
      return selectedId;
    }
    return executions[0]?._id ?? null;
  }, [selectedId, executions]);

  const { data: detailData, isFetching: isDetailFetching } =
    useGetAutomationExecutionQuery(
      { executionId: activeId as string, workspace_id: selectedWorkspace?._id },
      { skip: !activeId },
    );

  const execution = detailData?.data;
  const logs = execution?.execution_log || [];

  if (!isOpen) return null;

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent className="sm:max-w-5xl! max-w-[calc(100%-2rem)]! gap-0! border-none p-0! overflow-auto bg-slate-50 dark:bg-(--card-color) rounded-lg shadow-2xl flex flex-col md:flex-row max-h-[90vh] no-scrollbar">
        {/* Left: the runs */}
        <div className="w-full md:max-w-xs shrink-0 sm:p-6 p-4 border-b md:border-b-0 md:border-r border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) md:overflow-y-auto no-scrollbar">
          <AlertDialogHeader className="text-left rtl:text-right place-items-start">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400">
                  <History size={18} />
                </div>
                <AlertDialogTitle className="text-xl font-bold tracking-tight text-slate-900 dark:text-white text-left rtl:text-right">
                  Run History
                </AlertDialogTitle>
              </div>
              <Button
                variant="unstyled"
                onClick={onClose}
                className="p-1.5 md:hidden text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={20} />
              </Button>
            </div>
            <AlertDialogDescription className="text-slate-500 dark:text-slate-200 text-sm mt-1.5 text-left rtl:text-right">
              Every real run of {flowName || "this flow"}, node by node, with the
              exact request and response of each API call.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isListFetching}
            className="mt-4 w-full gap-2 h-9 rounded-lg text-xs font-bold"
          >
            <RefreshCw size={13} className={cn(isListFetching && "animate-spin")} />
            Refresh
          </Button>

          {activeId && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDiagnosingId(activeId)}
              title="Let the builder read this run and say what went wrong"
              className="ml-2 gap-1.5 text-xs h-8 border-[var(--primary-opacity-30)] dark:border-primary/20 text-primary hover:bg-light-primary dark:hover:bg-primary-darker/20"
            >
              <Sparkles size={13} />
              Fix with AI
            </Button>
          )}

          <div className="mt-4 space-y-1.5">
            {executions.length === 0 && !isListFetching && (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
                This flow has not run yet.
              </p>
            )}

            {executions.map((run: any) => (
              <button
                key={run._id}
                type="button"
                onClick={() => setSelectedId(run._id)}
                className={cn(
                  "w-full text-left rounded-lg border px-3 py-2 transition-colors",
                  activeId === run._id
                    ? "border-indigo-300 bg-indigo-50/60 dark:border-indigo-500/30 dark:bg-indigo-950/20"
                    : "border-slate-200 hover:bg-slate-50 dark:border-(--card-border-color) dark:hover:bg-white/5",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "text-[10px] font-bold uppercase px-1.5 py-0.5 rounded",
                      STATUS_STYLES[run.status] || STATUS_STYLES.cancelled,
                    )}
                  >
                    {run.status}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {run.created_at
                      ? new Date(run.created_at).toLocaleString()
                      : ""}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-300 truncate">
                  {run.contact_identifier || "—"}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: the selected run */}
        <div className="w-full md:flex-1 sm:p-6 p-4 md:overflow-y-auto no-scrollbar">
          <div className="hidden md:flex justify-end">
            <Button
              variant="unstyled"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X size={20} />
            </Button>
          </div>

          {!activeId ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-10 text-center">
              Pick a run on the left to see what happened.
            </p>
          ) : (
            <div className="space-y-4">
              {execution?.error && (
                <div className="rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-500/20 px-3 py-2 text-xs text-rose-700 dark:text-rose-300 break-all">
                  {execution.error}
                </div>
              )}

              <ExecutionLogs
                executionLogs={logs}
                title="What this run did"
                emptyText={
                  isDetailFetching ? "Loading…" : "This run recorded no steps."
                }
                className="h-[60vh]"
              />

              <p className="text-[11px] text-slate-400">
                Expand an HTTP step to see the exact body that was sent.
                Credentials in headers are masked, and long bodies are shortened.
              </p>
            </div>
          )}
        </div>
      </AlertDialogContent>
      <AiAgentPanel
        isOpen={Boolean(diagnosingId)}
        onClose={() => setDiagnosingId(null)}
        flowId={flowId}
        flowName={flowName}
        diagnoseExecutionId={diagnosingId}
      />
    </AlertDialog>
  );
}
