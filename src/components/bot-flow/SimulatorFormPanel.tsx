/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { FileText, Send } from "lucide-react";
import { useEffect, useState } from "react";

export type WaitingDescriptor = {
  node_id: string;
  node_type: string;
  node_name?: string | null;
  expects: "text" | "button" | "list" | "form";
  options?: { id: string; title: string }[];
  form?: {
    form_id: string | null;
    fields: {
      name: string;
      label: string;
      type: string;
      required: boolean;
      options?: { value: string; label: string }[];
    }[];
  };
};

/**
 * Fills in and submits the WhatsApp Form the simulator is parked on.
 *
 * The simulator only ever had a text box, so a form could not be answered at
 * all: the test skipped the pause, ran the nodes after the form with nothing
 * filled in, and showed a confirmation message full of blanks that production
 * would never send. Everything about the site-visit journey downstream of the
 * form — the confirmation, the payment button, the saved date and time — was
 * untestable.
 *
 * The fields come from the form's own definition on the server, so what is
 * asked here is what a real contact is asked.
 */
export function SimulatorFormPanel({
  waiting,
  onSubmit,
  disabled,
}: {
  waiting: WaitingDescriptor;
  onSubmit: (formData: Record<string, any>) => void;
  disabled?: boolean;
}) {
  const fields = waiting.form?.fields || [];
  const [values, setValues] = useState<Record<string, any>>({});

  // A different form node means a different set of answers.
  useEffect(() => {
    setValues({});
  }, [waiting.node_id, waiting.form?.form_id]);

  const missingRequired = fields
    .filter((field) => field.required)
    .filter((field) => {
      const value = values[field.name];
      return value === undefined || value === null || String(value).trim() === "";
    })
    .map((field) => field.label || field.name);

  const inputTypeFor = (type: string) => {
    switch (type) {
      case "date":
        return "date";
      case "datetime":
        return "datetime-local";
      case "time":
        return "time";
      case "number":
        return "number";
      case "email":
        return "email";
      case "phone":
        return "tel";
      default:
        return "text";
    }
  };

  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3 dark:border-amber-900/40 dark:bg-amber-950/20">
      <div className="mb-2 flex items-center gap-2">
        <FileText size={14} className="text-amber-600 dark:text-amber-400" />
        <span className="text-xs font-semibold text-amber-800 dark:text-amber-200">
          The flow is waiting for this form
        </span>
      </div>

      {fields.length === 0 ? (
        <p className="text-[11px] text-amber-700 dark:text-amber-300">
          This form has no readable fields on the server, so there is nothing to fill
          in. Submit to release the wait and see what the flow does next.
        </p>
      ) : (
        <div className="space-y-2.5">
          {fields.map((field) => (
            <div key={field.name} className="flex flex-col space-y-1">
              <Label className="text-[11px] font-medium text-slate-500 dark:text-slate-300">
                {field.label || field.name}
                {field.required ? " *" : ""}
              </Label>

              {field.options && field.options.length > 0 ? (
                <select
                  value={values[field.name] ?? ""}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                  }
                  className="h-9 rounded-md border border-slate-200 bg-white px-2 text-xs dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                >
                  <option value="">Choose…</option>
                  {field.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : field.type === "textarea" ? (
                <textarea
                  rows={2}
                  value={values[field.name] ?? ""}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                  }
                  className="rounded-md border border-slate-200 bg-white p-2 text-xs dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                />
              ) : (
                <Input
                  type={inputTypeFor(field.type)}
                  value={values[field.name] ?? ""}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                  }
                  className="h-9 bg-white text-xs dark:bg-(--page-body-bg)"
                />
              )}
            </div>
          ))}
        </div>
      )}

      <Button
        size="sm"
        disabled={disabled || missingRequired.length > 0}
        onClick={() => onSubmit(values)}
        title={
          missingRequired.length > 0
            ? `Still needed: ${missingRequired.join(", ")}`
            : "Submit as the contact would"
        }
        className="mt-3 h-8 w-full justify-center gap-1.5 text-xs"
      >
        <Send size={13} /> Submit the form
      </Button>

      {missingRequired.length > 0 && (
        <p className="mt-1.5 text-[11px] text-amber-700 dark:text-amber-300">
          Still needed: {missingRequired.join(", ")}
        </p>
      )}
    </div>
  );
}

/** What the simulator's test contact has learned so far. */
export function SimulatorContactPanel({
  contact,
}: {
  contact: {
    name?: string;
    language?: string | null;
    custom_fields?: Record<string, any>;
    tags?: string[];
  } | null;
}) {
  const fields = Object.entries(contact?.custom_fields || {}).filter(
    ([, value]) => value !== undefined && value !== null && value !== "",
  );

  if (!contact || (fields.length === 0 && !contact.language && !contact.tags?.length)) {
    return null;
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-(--card-border-color) dark:bg-(--card-color)">
      <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
        What the flow has remembered
      </p>
      <div className="space-y-1">
        {contact.language && (
          <div className="flex items-baseline justify-between gap-2 text-[11px]">
            <span className="text-slate-400">language</span>
            <span className="font-mono text-slate-700 dark:text-slate-200">
              {contact.language}
            </span>
          </div>
        )}
        {fields.map(([key, value]) => (
          <div key={key} className="flex items-baseline justify-between gap-2 text-[11px]">
            <span className="shrink-0 text-slate-400">{key}</span>
            <span className="truncate font-mono text-slate-700 dark:text-slate-200">
              {typeof value === "object" ? JSON.stringify(value) : String(value)}
            </span>
          </div>
        ))}
        {(contact.tags || []).length > 0 && (
          <div className="flex items-baseline justify-between gap-2 text-[11px]">
            <span className="text-slate-400">tags</span>
            <span className="font-mono text-slate-700 dark:text-slate-200">
              {(contact.tags || []).join(", ")}
            </span>
          </div>
        )}
      </div>
      <p className="mt-2 text-[10px] text-slate-400">
        Kept on a test contact of its own, never on your contact list. Reset forgets it.
      </p>
    </div>
  );
}
