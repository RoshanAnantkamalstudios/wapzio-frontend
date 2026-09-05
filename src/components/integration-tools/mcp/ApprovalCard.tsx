/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Bot, CalendarClock, Check, Clock, FileText, Users, X } from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { Badge } from "@/src/elements/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Textarea } from "@/src/elements/ui/textarea";
import { Label } from "@/src/elements/ui/label";
import { formatDateTime } from "@/src/utils";
import Can from "@/src/components/shared/Can";
import { useApproveMcpApprovalMutation, useRejectMcpApprovalMutation } from "@/src/redux/api/mcpApi";
import type { McpApproval, McpApprovalStatus } from "@/src/types/mcp";

const STATUS_VARIANT: Record<McpApprovalStatus, "warning" | "success" | "destructive" | "secondary" | "info"> = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
  expired: "secondary",
  consumed: "info",
};

const minutesLeft = (iso: string) => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 60000));

const ApprovalCard = ({ approval, compact = false }: { approval: McpApproval; compact?: boolean }) => {
  const { t } = useTranslation();
  const [approve, { isLoading: approving }] = useApproveMcpApprovalMutation();
  const [reject, { isLoading: rejecting }] = useRejectMcpApprovalMutation();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [left, setLeft] = useState(() => minutesLeft(approval.expires_at));

  // Countdown so the person sees the window closing without reloading.
  useEffect(() => {
    if (approval.status !== "pending") return;
    const id = setInterval(() => setLeft(minutesLeft(approval.expires_at)), 30000);
    return () => clearInterval(id);
  }, [approval.status, approval.expires_at]);

  const statusLabel: Record<McpApprovalStatus, string> = {
    pending: t("mcp_status_pending", "Awaiting your approval"),
    approved: t("mcp_status_approved", "Approved"),
    rejected: t("mcp_status_rejected", "Rejected"),
    expired: t("mcp_status_expired", "Expired"),
    consumed: t("mcp_status_consumed", "Sent"),
  };

  const isTemplateSubmit = approval.action === "template.submit";

  const handleApprove = async () => {
    try {
      await approve(approval.approval_id).unwrap();
      toast.success(
        isTemplateSubmit
          ? t("mcp_approved_toast_template", "Approved. The AI assistant can now submit this template to Meta.")
          : t("mcp_approved_toast", "Approved. The AI assistant can now send this campaign.")
      );
    } catch (err: any) {
      toast.error(err?.data?.message || t("mcp_approve_failed", "Could not approve this request."));
    }
  };

  const handleReject = async () => {
    try {
      await reject({ id: approval.approval_id, reason: reason.trim() || undefined }).unwrap();
      toast.success(t("mcp_rejected_toast", "Rejected. Nothing will be sent."));
      setRejectOpen(false);
      setReason("");
    } catch (err: any) {
      toast.error(err?.data?.message || t("mcp_reject_failed", "Could not reject this request."));
    }
  };

  const d = approval.details || {};
  const isPending = approval.status === "pending";

  return (
    <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 shrink-0 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-primary flex items-center justify-center">
            <Bot size={18} />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 dark:text-white break-words">
              {d.campaign_name
                ? t("mcp_send_campaign_title", "Send campaign “{{name}}”", { name: d.campaign_name })
                : isTemplateSubmit && d.template_name
                  ? t("mcp_submit_template_title", "Submit template “{{name}}” to Meta", { name: d.template_name })
                  : approval.summary}
            </p>
            <p className="text-xs text-slate-500 dark:text-gray-500 mt-1">
              {t("mcp_requested_by", "Requested by {{client}} · {{when}}", {
                client: approval.client_name || t("mcp_unknown_client", "an AI client"),
                when: formatDateTime(approval.created_at),
              })}
            </p>
          </div>
        </div>
        <Badge variant={STATUS_VARIANT[approval.status]}>{statusLabel[approval.status]}</Badge>
      </div>

      {isTemplateSubmit ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-gray-300">
            <FileText size={14} className="text-slate-400 shrink-0" />
            <span className="truncate">
              {d.template_name || "—"}
              {d.language_code ? <span className="text-slate-400"> · {d.language_code}</span> : null}
              {d.category ? <span className="text-slate-400"> · {d.category}</span> : null}
            </span>
          </div>
          {d.body && <p className="text-sm text-slate-600 dark:text-gray-400 bg-slate-50 dark:bg-(--dark-body) rounded-lg px-3 py-2 whitespace-pre-wrap break-words">{d.body}</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-gray-300">
            <FileText size={14} className="text-slate-400 shrink-0" />
            <span className="truncate">
              {d.template_name || "—"}
              {d.language_code ? <span className="text-slate-400"> · {d.language_code}</span> : null}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-gray-300">
            <Users size={14} className="text-slate-400 shrink-0" />
            <span className="font-semibold">{d.total_recipients ?? 0}</span>
            <span>{t("mcp_recipients", "recipients")}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-gray-300">
            <CalendarClock size={14} className="text-slate-400 shrink-0" />
            <span className="truncate">{d.scheduled_at ? formatDateTime(d.scheduled_at) : t("mcp_send_now", "Send immediately")}</span>
          </div>
        </div>
      )}

      {isPending && (
        <div className="flex items-center gap-2 text-xs text-amber-700 dark:text-amber-300">
          <Clock size={12} />
          {left > 0
            ? t("mcp_expires_in", "Expires in {{minutes}} min", { minutes: left })
            : t("mcp_expires_now", "Expiring now")}
        </div>
      )}

      {!isPending && !compact && (
        <p className="text-xs text-slate-500 dark:text-gray-500">
          {approval.status === "approved" || approval.status === "consumed"
            ? t("mcp_approved_meta", "Approved via {{via}} · {{when}}", {
                via: approval.approved_via === "elicitation" ? t("mcp_via_client", "the AI client dialog") : t("mcp_via_dashboard", "dashboard"),
                when: approval.approved_at ? formatDateTime(approval.approved_at) : "—",
              })
            : approval.status === "rejected"
              ? `${t("mcp_rejected_meta", "Rejected")}${approval.reject_reason ? `: ${approval.reject_reason}` : ""}`
              : isTemplateSubmit
                ? t("mcp_expired_meta_template", "Nobody approved it within the time window. Nothing was submitted.")
                : t("mcp_expired_meta", "Nobody approved it within the time window. Nothing was sent.")}
        </p>
      )}

      {isPending && (
        <Can
          permission={isTemplateSubmit ? "create.template" : "create.campaigns"}
          fallback={<p className="text-xs text-slate-500">{isTemplateSubmit ? t("mcp_no_permission_template", "Only a user who can create templates may approve this.") : t("mcp_no_permission", "Only a user who can create campaigns may approve this.")}</p>}
        >
          <div className="flex flex-wrap gap-2 pt-1">
            <Button onClick={handleApprove} disabled={approving || rejecting} className="h-10 px-5 rounded-lg text-white font-semibold flex items-center gap-2">
              <Check size={16} />
              {approving ? t("mcp_approving", "Approving…") : isTemplateSubmit ? t("mcp_approve_submit", "Approve & allow submit") : t("mcp_approve_send", "Approve & allow send")}
            </Button>
            <Button variant="outline" onClick={() => setRejectOpen(true)} disabled={approving || rejecting} className="h-10 px-5 rounded-lg flex items-center gap-2 text-red-600 hover:text-red-600">
              <X size={16} />
              {t("mcp_reject", "Reject")}
            </Button>
          </div>
        </Can>
      )}

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="sm:max-w-106.25 dark:bg-(--card-color) dark:border-(--card-border-color)">
          <DialogHeader>
            <DialogTitle>{t("mcp_reject_title", "Reject this request?")}</DialogTitle>
            <DialogDescription>
              {isTemplateSubmit
                ? t("mcp_reject_desc_template", "The AI assistant will be told the request was declined. Nothing will be submitted.")
                : t("mcp_reject_desc", "The AI assistant will be told the request was declined. Nothing will be sent.")}
            </DialogDescription>
          </DialogHeader>
          <div className="py-2 space-y-2">
            <Label className="text-sm font-semibold text-slate-700 dark:text-gray-300">{t("mcp_reject_reason", "Reason (optional)")}</Label>
            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} rows={3} placeholder={t("mcp_reject_reason_placeholder", "e.g. wrong audience, send tomorrow instead")} />
          </div>
          <DialogFooter>
            <div className="flex gap-2 w-full">
              <Button variant="outline" onClick={() => setRejectOpen(false)} className="flex-1 rounded-lg h-11">
                {t("cancel", "Cancel")}
              </Button>
              <Button variant="destructive" onClick={handleReject} disabled={rejecting} className="flex-1 rounded-lg h-11">
                {rejecting ? t("mcp_rejecting", "Rejecting…") : t("mcp_reject", "Reject")}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ApprovalCard;
