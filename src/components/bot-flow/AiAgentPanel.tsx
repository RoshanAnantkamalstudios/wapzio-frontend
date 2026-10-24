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
import { Textarea } from "@/src/elements/ui/textarea";
import { cn } from "@/src/lib/utils";
import {
  runAgentStream,
  useCompleteAgentApprovalMutation,
  useDecideAgentApprovalMutation,
  useGetAgentApprovalsQuery,
  useGetAgentBudgetQuery,
  type AgentApproval,
  type AgentEvent,
} from "@/src/redux/api/aiAgentApi";
import { useAppSelector } from "@/src/redux/hooks";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CircleDot,
  ExternalLink,
  Loader2,
  Send,
  ShieldQuestion,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

/**
 * The flow builder you talk to.
 *
 * Distinct from "Build with AI", which is a questionnaire that generates a flow
 * in one shot. This one holds a conversation: it reads what the account already
 * has, asks two to four questions before it builds anything, runs what it built
 * through the simulator, and asks a person to publish. The steps are streamed
 * because watching an agent work on your own account is the difference between
 * trusting it and not.
 *
 * It cannot publish, submit a template to Meta, send a message or delete
 * anything. The approvals at the bottom are the only way any of that happens,
 * and pressing Approve here calls exactly the endpoint the manual button calls.
 */
type Step =
  | { kind: "said"; text: string }
  | { kind: "tool"; tool: string; why?: string | null; ok?: boolean; error?: string | null; note?: string }
  | { kind: "refused"; tool: string; reason: string }
  | { kind: "thinking" };

export default function AiAgentPanel({
  isOpen,
  onClose,
  flowId,
  flowName,
  diagnoseExecutionId,
  subject = "flow",
  onFlowDrafted,
}: {
  isOpen: boolean;
  onClose: () => void;
  flowId?: string;
  flowName?: string;
  /** Set when opened from Run History: the agent diagnoses instead of building. */
  diagnoseExecutionId?: string | null;
  /**
   * What this panel is for. The agent and its tools are the same either way —
   * only the framing differs, because "describe the bot you want" is the wrong
   * prompt on the Templates page.
   */
  subject?: "flow" | "template";
  onFlowDrafted?: (flowIds: string[]) => void;
}) {
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);

  const [request, setRequest] = useState("");
  const [steps, setSteps] = useState<Step[]>([]);
  const [questions, setQuestions] = useState<string[]>([]);
  const [answer, setAnswer] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState<{ status: string; message?: string | null; nextSteps: string[]; flows: string[] } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const { data: approvalsResponse, refetch: refetchApprovals } = useGetAgentApprovalsQuery(
    { status: "pending" },
    { skip: !isOpen },
  );
  const { data: budgetResponse } = useGetAgentBudgetQuery(undefined, { skip: !isOpen });
  const [decide] = useDecideAgentApprovalMutation();
  const [complete] = useCompleteAgentApprovalMutation();

  const approvals: AgentApproval[] = (approvalsResponse as any)?.data || [];
  const budget = (budgetResponse as any)?.data;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [steps, questions, finished]);

  // Leaving mid-run must stop the run, not leave it writing to a closed panel.
  useEffect(() => {
    if (!isOpen) {
      abortRef.current?.abort();
      abortRef.current = null;
    }
  }, [isOpen]);

  const push = (step: Step) => setSteps((prev) => [...prev, step]);

  const handleEvent = (event: AgentEvent) => {
    switch (event.type) {
      case "session":
        setSessionId(event.session_id);
        break;
      case "thinking":
        setSteps((prev) =>
          prev.length && prev[prev.length - 1].kind === "thinking" ? prev : [...prev, { kind: "thinking" }],
        );
        break;
      case "tool":
        setSteps((prev) => [
          ...prev.filter((step) => step.kind !== "thinking"),
          { kind: "tool", tool: event.tool, why: event.why },
        ]);
        break;
      case "tool_result":
        setSteps((prev) => {
          const next = [...prev];
          for (let i = next.length - 1; i >= 0; i -= 1) {
            const step = next[i];
            if (step.kind === "tool" && step.tool === event.tool && step.ok === undefined) {
              next[i] = { ...step, ok: event.ok, error: event.error, note: describeResult(event.result) };
              break;
            }
          }
          return next;
        });
        break;
      case "refused":
        setSteps((prev) => [
          ...prev.filter((step) => step.kind !== "thinking"),
          { kind: "refused", tool: event.tool, reason: event.reason },
        ]);
        break;
      case "questions":
        setSteps((prev) => prev.filter((step) => step.kind !== "thinking"));
        if (event.message) push({ kind: "said", text: event.message });
        setQuestions(event.questions);
        break;
      case "done":
        setSteps((prev) => prev.filter((step) => step.kind !== "thinking"));
        setFinished({
          status: event.status,
          message: event.message,
          nextSteps: event.next_steps || [],
          flows: event.created_flow_ids || [],
        });
        if (event.created_flow_ids?.length && onFlowDrafted) onFlowDrafted(event.created_flow_ids);
        refetchApprovals();
        break;
      case "error":
        setSteps((prev) => prev.filter((step) => step.kind !== "thinking"));
        if (event.code === "NO_AI_MODEL") {
          toast.error(`${event.message} Settings → AI Models.`);
        } else {
          toast.error(event.message);
        }
        setFinished({ status: "failed", message: event.message, nextSteps: [], flows: [] });
        break;
    }
  };

  const start = async (text: string, continuing: boolean) => {
    if (!text.trim() || running) return;

    setRunning(true);
    setFinished(null);
    setQuestions([]);
    if (!continuing) setSteps([]);
    push({ kind: "said", text: continuing ? `You: ${text}` : text });

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await runAgentStream(
        {
          request: text,
          ...(continuing && sessionId ? { session_id: sessionId } : {}),
          ...(diagnoseExecutionId ? { flow_id: flowId, execution_id: diagnoseExecutionId } : {}),
        },
        handleEvent,
        {
          workspaceId: selectedWorkspace?._id,
          signal: controller.signal,
          diagnose: Boolean(diagnoseExecutionId) && !continuing,
        },
      );
    } catch (error: any) {
      if (error?.name !== "AbortError") {
        toast.error(error?.message || "The builder stopped unexpectedly.");
      }
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  /**
   * Approving does not publish anything by itself. The server authorises it and
   * names the endpoint that does — the same one the dashboard button calls —
   * and this makes that call, then reports the outcome back.
   */
  const onApprove = async (approval: AgentApproval) => {
    try {
      const decided: any = await decide({ id: approval.id, decision: "approve" }).unwrap();
      const perform = decided?.data?.perform;
      if (!perform) {
        toast.error("Approved, but the server did not say what to call.");
        return;
      }

      const response = await fetch(perform.path, {
        method: perform.method,
        headers: {
          "Content-Type": "application/json",
          ...(selectedWorkspace?._id ? { "x-workspace-id": selectedWorkspace._id } : {}),
        },
        body: perform.method === "GET" ? undefined : JSON.stringify(perform.body || {}),
      });
      const payload = await response.json().catch(() => ({}));

      await complete({ id: approval.id, ok: response.ok, result: payload }).unwrap();

      if (response.ok) toast.success(`${approval.label} — done.`);
      else toast.error(payload?.message || `${approval.label} failed.`);
    } catch (error: any) {
      toast.error(error?.data?.message || "Could not approve that.");
    } finally {
      refetchApprovals();
    }
  };

  const onReject = async (approval: AgentApproval) => {
    try {
      await decide({ id: approval.id, decision: "reject" }).unwrap();
      toast.success("Declined.");
    } catch (error: any) {
      toast.error(error?.data?.message || "Could not decline that.");
    } finally {
      refetchApprovals();
    }
  };

  const intro = diagnoseExecutionId
    ? `Looking at what went wrong with ${flowName || "this flow"}.`
    : subject === "template"
      ? "Describe the message you want to send. It checks what you already have, drafts the template, and asks you before anything goes to Meta — a submitted name is locked for 30 days, so that decision stays yours."
      : flowId
        ? `Describe what to build or change in ${flowName || "this flow"}. It reads your templates, fields and forms first, asks a couple of questions, and saves a draft — it never publishes.`
        : "Describe the bot you want. It reads your templates, fields and forms first, asks a couple of questions, and saves a draft — it never publishes.";

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent className="flex max-h-[90vh] max-w-[calc(100%-2rem)]! flex-col gap-0! overflow-hidden rounded-lg border-none bg-white p-0! shadow-2xl sm:max-w-2xl! dark:bg-(--card-color)">
        <AlertDialogHeader className="shrink-0 border-b border-slate-200 p-5 text-left dark:border-(--card-border-color)">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-primary p-1.5">
                <Sparkles size={15} className="text-white" />
              </div>
              <div>
                <AlertDialogTitle className="text-left text-base font-bold text-slate-900 dark:text-white">
                  {diagnoseExecutionId
                    ? "Fix with AI"
                    : subject === "template"
                      ? "Template builder"
                      : "Flow builder"}
                </AlertDialogTitle>
                {budget && (
                  <p className="text-[11px] text-slate-400">
                    {budget.remaining} of {budget.limit} builds left this month
                  </p>
                )}
              </div>
            </div>
            <Button variant="unstyled" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
              <X size={18} />
            </Button>
          </div>
          <AlertDialogDescription className="mt-2 text-left text-xs text-slate-500 dark:text-slate-300">
            {intro}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="min-h-[220px] flex-1 space-y-2.5 overflow-y-auto bg-slate-50/60 p-5 dark:bg-(--page-body-bg)">
          {steps.length === 0 && !running && !finished && (
            <p className="py-8 text-center text-xs text-slate-400">
              {diagnoseExecutionId
                ? "Press Start and it will read the run."
                : subject === "template"
                  ? "Nothing yet. Describe the message below."
                  : "Nothing yet. Describe the bot below."}
            </p>
          )}

          {steps.map((step, index) => (
            <StepRow key={index} step={step} />
          ))}

          {questions.length > 0 && (
            <div className="rounded-lg border border-primary/30 bg-light-primary p-3 dark:bg-primary-darker/15">
              <div className="mb-2 flex items-center gap-1.5">
                <ShieldQuestion size={13} className="text-primary" />
                <span className="text-xs font-semibold text-primary">
                  A few things first
                </span>
              </div>
              <ol className="mb-3 ml-4 list-decimal space-y-1">
                {questions.map((question) => (
                  <li key={question} className="text-xs text-slate-700 dark:text-slate-200">
                    {question}
                  </li>
                ))}
              </ol>
              <Textarea
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                placeholder="Answer in your own words — one message is fine."
                className="min-h-[70px] resize-none bg-white text-xs dark:bg-(--card-color)"
              />
              <Button
                size="sm"
                disabled={running || !answer.trim()}
                onClick={() => {
                  const text = answer;
                  setAnswer("");
                  start(text, true);
                }}
                className="mt-2 h-8 gap-1.5 text-xs"
              >
                <ArrowRight size={13} /> Send answers
              </Button>
            </div>
          )}

          {finished && (
            <div
              className={cn(
                "rounded-lg border p-3",
                finished.status === "failed"
                  ? "border-red-200 bg-red-50 dark:border-red-900/40 dark:bg-red-950/20"
                  : "border-emerald-200 bg-emerald-50 dark:border-emerald-900/40 dark:bg-emerald-950/20",
              )}
            >
              <p className="text-xs font-medium text-slate-800 dark:text-slate-100">
                {finished.message || (finished.status === "failed" ? "It could not finish." : "Done.")}
              </p>
              {finished.nextSteps.length > 0 && (
                <ul className="mt-2 ml-4 list-disc space-y-0.5">
                  {finished.nextSteps.map((next) => (
                    <li key={next} className="text-[11px] text-slate-600 dark:text-slate-300">
                      {next}
                    </li>
                  ))}
                </ul>
              )}
              {finished.flows.map((draftedFlowId) => (
                <a
                  key={draftedFlowId}
                  href={`/bot_flow/${draftedFlowId}`}
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                >
                  <ExternalLink size={11} /> Open the draft it built
                </a>
              ))}
            </div>
          )}

          {approvals.length > 0 && (
            <div className="space-y-2 pt-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Waiting on you
              </p>
              {approvals.map((approval) => (
                <div
                  key={approval.id}
                  className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-900/40 dark:bg-amber-950/20"
                >
                  <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                    {approval.label}: {approval.target_name}
                  </p>
                  {approval.reason && (
                    <p className="mt-0.5 text-[11px] text-amber-800 dark:text-amber-300">{approval.reason}</p>
                  )}
                  {approval.warning && (
                    <p className="mt-1 flex items-start gap-1 text-[11px] text-amber-700 dark:text-amber-400">
                      <AlertTriangle size={11} className="mt-0.5 shrink-0" />
                      {approval.warning}
                    </p>
                  )}
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" onClick={() => onApprove(approval)} className="h-7 gap-1 text-[11px]">
                      <Check size={12} /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onReject(approval)}
                      className="h-7 gap-1 text-[11px]"
                    >
                      <X size={12} /> Decline
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div ref={endRef} />
        </div>

        <div className="shrink-0 border-t border-slate-200 p-4 dark:border-(--card-border-color)">
          {questions.length === 0 && (
            <div className="flex items-end gap-2">
              <Textarea
                value={request}
                onChange={(event) => setRequest(event.target.value)}
                placeholder={
                  diagnoseExecutionId
                    ? "Anything you noticed? (optional)"
                    : subject === "template"
                      ? "e.g. A utility template telling a customer their site visit is confirmed, with the date and time"
                      : "e.g. Greet people in English, Hindi or Marathi, ask their budget, then book a site visit"
                }
                disabled={running}
                className="min-h-[60px] flex-1 resize-none text-xs"
              />
              <Button
                disabled={running || (!request.trim() && !diagnoseExecutionId)}
                onClick={() => {
                  const text = request.trim() || "Work out what is wrong and tell me.";
                  setRequest("");
                  start(text, Boolean(sessionId) && !diagnoseExecutionId && steps.length > 0);
                }}
                className="h-10 shrink-0 gap-1.5 text-xs"
              >
                {running ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                {running ? "Working" : diagnoseExecutionId ? "Start" : "Build"}
              </Button>
            </div>
          )}
          <p className="mt-2 text-[10px] text-slate-400">
            It saves drafts only. Publishing, submitting a template to Meta and sending
            anything stay with you.
            {subject === "template" && " Meta locks a submitted template name for 30 days, approved or not."}
          </p>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** A one-line summary of a tool result, for the step list. */
function describeResult(result: unknown): string | undefined {
  if (!result || typeof result !== "object") return undefined;
  const value = result as Record<string, any>;
  if (Array.isArray(result)) return `${result.length} found`;
  if (value.flow_id) return `draft saved (${value.nodes ?? "?"} steps)`;
  if (value.template_id) return "template draft saved";
  if (value.form_id) return "form draft saved";
  if (value.approval_id) return "waiting on you";
  if (value.triggered === false) return "the trigger did not match";
  if (Array.isArray(value.messages_sent)) return `${value.messages_sent.length} message(s) in the simulator`;
  if (value.ok === false && Array.isArray(value.errors)) return `${value.errors.length} problem(s) to fix`;
  if (value.ok === true) return "ok";
  return undefined;
}

const TOOL_LABELS: Record<string, string> = {
  list_flows: "Looking at your flows",
  get_flow: "Reading the flow",
  list_templates: "Looking at your templates",
  list_custom_fields: "Looking at your contact fields",
  list_forms: "Looking at your forms",
  list_media: "Looking at your media",
  list_tags: "Looking at your tags",
  list_pipelines: "Looking at your pipelines",
  list_workspace_variables: "Looking at your saved settings",
  get_executions: "Reading recent runs",
  get_execution: "Reading the run",
  validate_spec: "Checking the design",
  create_flow_from_spec: "Saving the draft",
  update_flow_from_spec: "Rebuilding the flow",
  create_custom_field: "Adding a contact field",
  create_template_draft: "Drafting a template",
  create_form: "Drafting a form",
  simulate_flow: "Testing it in the simulator",
  request_approval: "Asking you to approve something",
};

function StepRow({ step }: { step: Step }) {
  if (step.kind === "thinking") {
    return (
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Loader2 size={12} className="animate-spin" /> Thinking…
      </div>
    );
  }

  if (step.kind === "said") {
    return (
      <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-700 dark:text-slate-200">
        {step.text}
      </p>
    );
  }

  if (step.kind === "refused") {
    return (
      <div className="flex items-start gap-2 rounded-md border border-slate-200 bg-white p-2 text-[11px] dark:border-(--card-border-color) dark:bg-(--card-color)">
        <AlertTriangle size={12} className="mt-0.5 shrink-0 text-amber-500" />
        <span className="text-slate-600 dark:text-slate-300">{step.reason}</span>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2 text-xs">
      {step.ok === undefined ? (
        <CircleDot size={12} className="mt-0.5 shrink-0 animate-pulse text-primary" />
      ) : step.ok ? (
        <Check size={12} className="mt-0.5 shrink-0 text-emerald-500" />
      ) : (
        <X size={12} className="mt-0.5 shrink-0 text-red-500" />
      )}
      <div className="min-w-0">
        <span className="font-medium text-slate-700 dark:text-slate-200">
          {TOOL_LABELS[step.tool] || step.tool}
        </span>
        {step.note && <span className="text-slate-400"> — {step.note}</span>}
        {step.error && <span className="text-red-500"> — {step.error}</span>}
        {step.why && (
          <p className="flex items-start gap-1 text-[10px] text-slate-400">
            <Wrench size={9} className="mt-0.5 shrink-0" />
            {step.why}
          </p>
        )}
      </div>
    </div>
  );
}
