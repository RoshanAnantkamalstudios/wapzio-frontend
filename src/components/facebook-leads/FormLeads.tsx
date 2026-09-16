/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { ArrowLeft, Eye, RefreshCw } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";

import { ROUTES } from "@/src/constants";
import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { useGetFacebookLeadFormByIdQuery, useGetFacebookLeadFormLeadsQuery } from "@/src/redux/api/facebookApi";
import CommonHeader from "@/src/shared/CommonHeader";
import { DataTable } from "@/src/shared/DataTable";
import { Column } from "@/src/types/shared";
import { formatDateTime } from "@/src/utils";

interface LeadRow {
  _id: string;
  lead_gen_id: string;
  // Meta's field_data: one entry per answered question.
  raw_payload: { name?: string; field_name?: string; values?: string[] }[] | Record<string, any>;
  contact_id?: { name?: string; phone_number?: string; email?: string } | null;
  status: "pending" | "mapped" | "created" | "failed";
  error_message?: string | null;
  created_at: string;
}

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

const statusStyles: Record<string, string> = {
  created: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400",
  mapped: "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:bg-blue-500/20 dark:text-blue-400",
  pending: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-500/20 dark:text-amber-400",
  failed: "bg-red-500/10 text-red-600 border-red-500/20 dark:bg-red-500/20 dark:text-red-400",
};

const statusLabels: Record<string, string> = {
  created: "Contact created",
  mapped: "Mapped",
  pending: "Waiting for mapping",
  failed: "Failed",
};

const FormLeads: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const formId = String(params?.id || "");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [openLead, setOpenLead] = useState<LeadRow | null>(null);

  const { data: formData } = useGetFacebookLeadFormByIdQuery(formId, { skip: !formId });
  const {
    data: leadsData,
    isLoading,
    isFetching,
    refetch,
  } = useGetFacebookLeadFormLeadsQuery({ id: formId, page, limit }, { skip: !formId });

  const form = formData?.data;
  const leads: LeadRow[] = useMemo(() => (leadsData?.data as LeadRow[]) || [], [leadsData]);
  // The endpoint answers with its own pagination block, outside the shared ApiResponse shape.
  const total = (leadsData as any)?.pagination?.totalItems ?? leads.length;

  const columns: Column<LeadRow>[] = [
    {
      header: "Submitted",
      cell: (row) => <span className="text-xs text-gray-500 dark:text-gray-400">{formatDateTime(row.created_at)}</span>,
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
        return <span className="text-sm text-slate-600 dark:text-slate-300">{phone || "—"}</span>;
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
      cell: (row) => (
        <div className="flex flex-col gap-1">
          <Badge className={`w-fit px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${statusStyles[row.status] || statusStyles.pending}`}>
            {statusLabels[row.status] || row.status}
          </Badge>
          {row.status === "failed" && row.error_message && (
            <span className="text-[11px] text-red-500 max-w-60 break-words">{row.error_message}</span>
          )}
        </div>
      ),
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

  return (
    <div className="space-y-6">
      <CommonHeader
        title={form?.form_name ? `Leads — ${form.form_name}` : "Form Leads"}
        description="Every submission received from this Facebook lead form."
        rightContent={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-10 rounded-lg" onClick={() => router.push(`${ROUTES.FacebookLead}?tab=connected`)}>
              <ArrowLeft size={15} /> Back to forms
            </Button>
            <Button variant="outline" size="sm" className="h-10 rounded-lg" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCw size={15} className={isFetching ? "animate-spin" : ""} /> Refresh
            </Button>
          </div>
        }
      />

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
        emptyMessage="No leads submitted through this form yet."
        actionPermission={["view.facebook_leads"]}
      />

      <Dialog open={!!openLead} onOpenChange={(open) => !open && setOpenLead(null)}>
        <DialogContent className="sm:max-w-lg!">
          <DialogHeader>
            <DialogTitle>Submitted answers</DialogTitle>
          </DialogHeader>

          <div className="space-y-3 max-h-[60vh] overflow-y-auto">
            {openLead && (
              <>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Received {formatDateTime(openLead.created_at)} · Lead ID {openLead.lead_gen_id}
                </div>
                {toFields(openLead.raw_payload).length === 0 && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Facebook sent no answers with this lead, so there is nothing to map to a contact.
                  </p>
                )}
                {toFields(openLead.raw_payload).map((field, index) => (
                  <div key={`${field.label}-${index}`} className="rounded-lg border border-slate-200 dark:border-(--card-border-color) px-3 py-2">
                    <div className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">{field.label}</div>
                    <div className="text-sm text-slate-800 dark:text-slate-100 break-words">{field.value || "—"}</div>
                  </div>
                ))}
                {openLead.status === "failed" && openLead.error_message && (
                  <div className="rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
                    {openLead.error_message}
                  </div>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FormLeads;
