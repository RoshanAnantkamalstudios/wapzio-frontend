/* eslint-disable @typescript-eslint/no-explicit-any */
import { cn } from "@/src/lib/utils";
import { ExecutionLogsProps } from "@/src/types/botFlow";
import { ChevronDown, ChevronRight, Terminal } from "lucide-react";
import React, { useState } from "react";

/**
 * An HTTP node's own record of the call: what went out and what came back.
 * A receiver that could not parse the body still answers 200, so the status
 * alone never says whether the call did anything - only the bytes do.
 */
const HttpTrace: React.FC<{ http: any }> = ({ http }) => {
  const [open, setOpen] = useState(false);
  const { request, response } = http || {};
  if (!request) return null;

  const headerEntries = Object.entries(request.headers || {});

  return (
    <div className="mt-1">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 text-[10px] text-sky-300 hover:text-sky-200"
      >
        {open ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
        {request.method} {response?.status ? `→ ${response.status}` : "→ not sent"}
        {response?.duration_ms !== undefined && response?.duration_ms !== null
          ? ` · ${response.duration_ms}ms`
          : ""}
        {response?.attempts > 1 ? ` · ${response.attempts} attempts` : ""}
      </button>

      {open && (
        <div className="mt-1 space-y-1.5 border-l border-slate-700 pl-2">
          <div>
            <div className="text-[9px] uppercase tracking-wide text-slate-500">Sent</div>
            <div className="text-[10px] text-slate-300 break-all">{request.url}</div>
            {headerEntries.length > 0 && (
              <div className="text-[10px] text-slate-400 break-all">
                {headerEntries.map(([key, value]) => (
                  <div key={key}>
                    {key}: {String(value)}
                  </div>
                ))}
              </div>
            )}
            {request.body && (
              <pre className="mt-0.5 whitespace-pre-wrap break-all text-[10px] text-emerald-300">
                {request.body}
              </pre>
            )}
          </div>

          <div>
            <div className="text-[9px] uppercase tracking-wide text-slate-500">Received</div>
            {response ? (
              <>
                {response.error && (
                  <div className="text-[10px] text-rose-300">{response.error}</div>
                )}
                <pre className="whitespace-pre-wrap break-all text-[10px] text-slate-300">
                  {response.body ?? "(empty)"}
                </pre>
              </>
            ) : (
              <div className="text-[10px] text-amber-300">
                The request was never sent - see the error above.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const ExecutionLogs: React.FC<ExecutionLogsProps> = ({
  executionLogs,
  title = "Live Execution Traces",
  emptyText = "Logs will display here as nodes execute.",
  className,
}) => {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
        <Terminal size={14} className="text-emerald-500" />
        {title}
      </h4>
      <div
        className={cn(
          "border border-slate-100 dark:border-(--card-border-color) rounded-lg overflow-auto bg-slate-950 dark:bg-(--page-body-bg) text-slate-200 font-mono text-sm h-[300px] p-3 overflow-y-auto space-y-1.5 no-scrollbar",
          className,
        )}
      >
        {executionLogs.length === 0 ? (
          <div className="text-slate-500 flex items-center justify-center h-full">
            {emptyText}
          </div>
        ) : (
          executionLogs.map((log: any, idx: number) => (
            <div key={idx} className="flex flex-col pb-1">
              <div className="flex justify-between items-center">
                <span
                  className={cn(
                    "font-bold text-sm",
                    log.status === "success"
                      ? "text-emerald-400"
                      : "text-rose-400",
                  )}
                >
                  {String(log.status || "").toUpperCase()}: {log.node_type}
                </span>
                <span className="text-xs text-slate-300">
                  {log.start_time
                    ? new Date(log.start_time).toLocaleTimeString()
                    : ""}
                </span>
              </div>
              <span className="text-xs text-slate-400">ID: {log.node_id}</span>
              {log.error && (
                <span className="text-[9px] text-rose-300 bg-rose-950/30 px-1 py-0.5 mt-0.5 rounded break-all">
                  Err: {typeof log.error === "string" ? log.error : JSON.stringify(log.error)}
                </span>
              )}
              {log.http && <HttpTrace http={log.http} />}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
