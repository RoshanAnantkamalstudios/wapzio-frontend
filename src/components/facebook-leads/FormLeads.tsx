/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Eye, FileText, Inbox, Info } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";

import { ROUTES } from "@/src/constants";
import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { useGetFacebookLeadFormByIdQuery, useGetFacebookLeadFormLeadsQuery } from "@/src/redux/api/facebookApi";
import CommonHeader from "@/src/shared/CommonHeader";
import { DataTable } from "@/src/shared/DataTable";
import SendingBlockedBanner from "@/src/shared/SendingBlockedBanner";
import { Column } from "@/src/types/shared";
import { formatDateTime } from "@/src/utils";

type TemplateDelivery = "sent" | "delivered" | "read" | "failed";

interface LeadRow {
  _id: string;
  lead_gen_id: string;
  // Meta's field_data: one entry per answered question.
  raw_payload: { name?: string; field_name?: string; values?: string[] }[] | Record<string, any>;
  contact_id?: { name?: string; phone_number?: string; email?: string } | null;
  status: "pending" | "mapped" | "created" | "failed";
  error_message?: string | null;
  created_at: string;
  // The automated first template, tracked apart from `status`: the contact can
  // exist while Meta refuses the message.
  template_delivery?: TemplateDelivery | null;
  template_failure_reason?: string | null;
  template_failure_code?: number | null;
  template_sent_at?: string | null;
}

const DELIVERY_META: Record<TemplateDelivery, { label: string; className: string }> = {
  sent: { label: "Sent", className: "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:bg-blue-500/20 dark:text-blue-400" },
  delivered: { label: "Delivered", className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400" },
  read: { label: "Read", className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400" },
  failed: { label: "Not delivered", className: "bg-red-500/10 text-red-600 border-red-500/20 dark:bg-red-500/20 dark:text-red-400" },
};

const LEGACY_FAIL_PREFIX = "Automated template not sent:";

/**
 * What happened to the automated WhatsApp message for this lead. Rows written
 * before delivery tracking existed only carry the failure inside error_message,
 * so that prefix is read as a failure too.
 */
const templateOutcome = (row: LeadRow): { delivery: TemplateDelivery; reason: string | null } | null => {
  if (row.template_delivery) {
    return { delivery: row.template_delivery, reason: row.template_delivery === "failed" ? row.template_failure_reason || null : null };
  }
  if (row.status === "created" && row.error_message?.startsWith(LEGACY_FAIL_PREFIX)) {
    return { delivery: "failed", reason: row.error_message.slice(LEGACY_FAIL_PREFIX.length).trim() };
  }
  return null;
};

/** Meta sends an array of {name, values}; older rows may already be flattened. */
const toFields = (payload: LeadRow["raw_payload"]): { label: string; value: string }[] => {
  if (Array.isArray(payload)) {
    return payload.map((f) => ({
      label: String(f?.name || f?.field_name || "").replace(/_/g, " "),
      value: Array.isArray(f?.values) ? f.values.join(", ") : String(f?.values ?? ""),
    }));
  }
  if (payload && typeof payload === "object") {
    return Object.entries(payload).map(([label, value]) => ({
      label: label.replace(/_/g, " "),
      value: Array.isArray(value) ? value.join(", ") : String(value ?? ""),
    }));
  }
  return [];
};

/** First answer whose question name looks like one of `candidates`. */
const pick = (fields: { label: string; value: string }[], candidates: string[]) => {
  const found = fields.find((f) => candidates.some((c) => f.label.toLowerCase().replace(/\s/g, "_").includes(c)));
  return found?.value || "";
};

const STATUS_META: Record<string, { label: string; className: string }> = {
  created: { label: "Contact created", className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400" },
  mapped: { label: "Mapped", className: "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:bg-blue-500/20 dark:text-blue-400" },
  pending: { label: "Waiting for mapping", className: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-500/20 dark:text-amber-400" },
  failed: { label: "Failed", className: "bg-red-500/10 text-red-600 border-red-500/20 dark:bg-red-500/20 dark:text-red-400" },
};

const FormLeads: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const formId = String(params?.id || "");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [status, setStatus] = useState("all");
  const [openLead, setOpenLead] = useState<LeadRow | null>(null);

  const { data: formData } = useGetFacebookLeadFormByIdQuery(formId, { skip: !formId });
  const {
    data: leadsData,
    isLoading,
    isFetching,
    refetch,
  } = useGetFacebookLeadFormLeadsQuery(
    { id: formId, page, limit, ...(status !== "all" ? { status } : {}) },
    { skip: !formId },
  );

  const form = formData?.data;
  const leads: LeadRow[] = useMemo(() => (leadsData?.data as LeadRow[]) || [], [leadsData]);
  // The endpoint answers with its own pagination block, outside the shared ApiResponse shape.
  const total = (leadsData as any)?.pagination?.totalItems ?? leads.length;

  // The mapping decides whether a lead becomes a contact, so say plainly when there is none.
  const hasMapping = Array.isArray(form?.field_mapping) && form.field_mapping.length > 0;
  // Whether this form is supposed to send a first template at all; decides
  // what an empty WhatsApp column means.
  const sendsTemplate = Boolean(form?.send_first_template && form?.template_id);

  const columns: Column<LeadRow>[] = [
    {
      header: "Submitted",
      cell: (row) => <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">{formatDateTime(row.created_at)}</span>,
    },
    {
      header: "Name",
      cell: (row) => {
        const fields = toFields(row.raw_payload);
        const name = row.contact_id?.name || pick(fields, ["full_name", "name"]);
        return <span className="font-semibold text-slate-800 dark:text-slate-100">{name || "—"}</span>;
      },
    },
    {
      header: "Phone",
      cell: (row) => {
        const fields = toFields(row.raw_payload);
        const phone = row.contact_id?.phone_number || pick(fields, ["phone", "mobile"]);
        return <span className="text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">{phone || "—"}</span>;
      },
    },
    {
      header: "Email",
      cell: (row) => {
        const fields = toFields(row.raw_payload);
        const email = row.contact_id?.email || pick(fields, ["email"]);
        return <span className="text-sm text-slate-600 dark:text-slate-300 break-words">{email || "—"}</span>;
      },
    },
    {
      header: "Status",
      cell: (row) => {
        const meta = STATUS_META[row.status] || STATUS_META.pending;
        const failed = row.status === "failed" && row.error_message;
        // The reason itself stays out of the row: table cells never wrap, so a long
        // Meta error would run across the page. Full text lives in the lead dialog.
        return (
          <div className="flex items-center gap-1.5">
            <Badge className={`w-fit px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${meta.className}`}>{meta.label}</Badge>
            {failed && (
              <span title={row.error_message as string} className="flex items-center text-red-500" aria-label="Open this lead to read why it failed">
                <Info size={13} className="shrink-0" />
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: "WhatsApp message",
      cell: (row) => {
        const outcome = templateOutcome(row);
        if (!outcome) {
          return <span className="text-xs text-gray-400 dark:text-gray-500">{sendsTemplate ? "Not sent" : "—"}</span>;
        }
        const meta = DELIVERY_META[outcome.delivery];
        return (
          <div className="flex items-center gap-1.5">
            <Badge className={`w-fit px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${meta.className}`}>{meta.label}</Badge>
            {outcome.reason && (
              <span title={outcome.reason} className="flex items-center text-red-500" aria-label="Open this lead to read why it was not delivered">
                <Info size={13} className="shrink-0" />
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (row) => (
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            title="View all answers"
            className="w-10 h-10 border-none text-primary hover:text-primary hover:bg-primary/10 rounded-lg dark:hover:bg-primary/20 transition-all shadow-xs"
            onClick={() => setOpenLead(row)}
          >
            <Eye size={16} />
          </Button>
        </div>
      ),
    },
  ];

  const statusFilter = (
    <Select
      value={status}
      onValueChange={(value) => {
        setStatus(value);
        setPage(1);
      }}
    >
      <SelectTrigger className="h-11 w-56 rounded-lg bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
        <SelectValue placeholder="All statuses" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All statuses</SelectItem>
        <SelectItem value="created">Contact created</SelectItem>
        <SelectItem value="pending">Waiting for mapping</SelectItem>
        <SelectItem value="mapped">Mapped</SelectItem>
        <SelectItem value="failed">Failed</SelectItem>
      </SelectContent>
    </Select>
  );

  return (
    <div className="sm:p-8 pt-0! p-4 space-y-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <CommonHeader
        backBtn
        onBack={() => router.push(`${ROUTES.FacebookLead}?tab=connected`)}
        title={form?.form_name || "Form leads"}
        description="Every lead this Facebook form has sent, and what happened to each one."
        onRefresh={() => refetch()}
        isLoading={isFetching}
        rightContent={statusFilter}
      />

      {/* A number Meta refuses to send from makes every automated template here fail; say so where the leads are. */}
      <SendingBlockedBanner />

      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) overflow-hidden">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4 border-b border-slate-200/60 dark:border-(--card-border-color)">
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">Leads received</span>
            <span className="text-lg font-bold text-slate-800 dark:text-slate-100">{total}</span>
          </div>
          {form?.page_name && (
            <div className="flex flex-col">
              <span className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">Facebook page</span>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{form.page_name}</span>
            </div>
          )}
          {form?.created_at && (
            <div className="flex flex-col">
              <span className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">Connected</span>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{formatDateTime(form.created_at)}</span>
            </div>
          )}

          {!hasMapping && (
            <Button
              variant="outline"
              className="ms-auto h-10 rounded-lg gap-2 border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-500/20 font-semibold"
              onClick={() => router.push(ROUTES.FacebookLeadMapping.replace(":id", formId))}
            >
              <FileText size={15} /> Set up field mapping
            </Button>
          )}
        </div>

        {!hasMapping && (
          <p className="px-5 py-3 text-xs text-amber-700 dark:text-amber-400 bg-amber-50/60 dark:bg-amber-500/5 border-b border-amber-100 dark:border-amber-500/20">
            These leads are stored but no contact is created from them yet, because this form has no field mapping.
            Map the phone number or email field and the waiting leads are processed straight away.
          </p>
        )}

        <DataTable
          data={leads}
          columns={columns}
          isLoading={isLoading}
          isFetching={isFetching}
          totalCount={total}
          page={page}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={(newLimit) => {
            setLimit(newLimit);
            setPage(1);
          }}
          getRowId={(item) => item._id}
          emptyMessage={
            status === "all"
              ? "No leads submitted through this form yet."
              : "No leads with this status."
          }
          className="border-none shadow-none rounded-none"
          actionPermission={["view.facebook_leads"]}
        />
      </div>

      <Dialog open={!!openLead} onOpenChange={(open) => !open && setOpenLead(null)}>
        <DialogContent className="sm:max-w-lg!">
          <DialogHeader>
            <DialogTitle>Submitted answers</DialogTitle>
          </DialogHeader>

          {openLead && (
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <Badge className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${(STATUS_META[openLead.status] || STATUS_META.pending).className}`}>
                  {(STATUS_META[openLead.status] || STATUS_META.pending).label}
                </Badge>
                <span>{formatDateTime(openLead.created_at)}</span>
                <span className="opacity-60">Lead ID {openLead.lead_gen_id}</span>
              </div>

              {toFields(openLead.raw_payload).length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-8 text-center">
                  <Inbox size={26} className="text-slate-300 dark:text-slate-600" />
                  <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">
                    Facebook sent this lead with no answers attached, so there is nothing to turn into a contact.
                  </p>
                </div>
              ) : (
                toFields(openLead.raw_payload).map((field, index) => (
                  <div key={`${field.label}-${index}`} className="rounded-lg border border-slate-200 dark:border-(--card-border-color) px-3 py-2">
                    <div className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">{field.label}</div>
                    <div className="text-sm text-slate-800 dark:text-slate-100 break-words">{field.value || "—"}</div>
                  </div>
                ))
              )}

              {openLead.status === "failed" && openLead.error_message && (
                <div className="rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
                  {openLead.error_message}
                </div>
              )}

              {(() => {
                const outcome = templateOutcome(openLead);
                if (!outcome) return null;
                const meta = DELIVERY_META[outcome.delivery];
                const failed = outcome.delivery === "failed";
                return (
                  <div
                    className={`rounded-lg border px-3 py-2 ${
                      failed
                        ? "border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10"
                        : "border-slate-200 dark:border-(--card-border-color)"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">WhatsApp message</span>
                      <Badge className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${meta.className}`}>{meta.label}</Badge>
                    </div>
                    {openLead.template_sent_at && (
                      <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">Sent {formatDateTime(openLead.template_sent_at)}</div>
                    )}
                    {outcome.reason && <div className="mt-1 text-sm text-red-600 dark:text-red-400 break-words">{outcome.reason}</div>}
                  </div>
                );
              })()}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FormLeads;
