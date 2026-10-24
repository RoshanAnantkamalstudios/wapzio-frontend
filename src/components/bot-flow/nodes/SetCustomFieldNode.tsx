/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Button } from "@/src/elements/ui/button";
import { useReactFlow } from "@xyflow/react";
import { Database, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { BaseNode } from "./BaseNode";

/**
 * Remembers something about the contact.
 *
 * The node Save Response should always have had next to it. Expressing
 * "remember the language they just picked" used to take a Set Variable node and
 * a Save Response node per field — fifty-five such pairs in the bot this
 * platform was proved on — because Save Response could only read a value out of
 * the run, never state one.
 *
 * The difference from Set Variable, and the only thing worth understanding
 * here: a variable lasts for this run, and a custom field lasts for ever. The
 * returning-customer branch reads a field.
 */
interface FieldPair {
  key: string;
  value: string;
}

export function SetCustomFieldNode({ data, id }: any) {
  const { setNodes } = useReactFlow();
  const [touched, setTouched] = useState(false);

  const fields: FieldPair[] = Array.isArray(data.fields) && data.fields.length > 0
    ? data.fields
    : [{ key: "", value: "" }];

  const errors: string[] = [];
  if (touched || data.forceValidation) {
    fields.forEach((field, index) => {
      if (!field.key || !field.key.trim()) errors.push(`Field ${index + 1}: name is required.`);
    });
  }

  const update = (next: FieldPair[]) => {
    if (!touched) setTouched(true);
    setNodes((nodes) =>
      nodes.map((node) =>
        node.id === id ? { ...node, data: { ...node.data, fields: next } } : node,
      ),
    );
  };

  const updateField = (index: number, prop: keyof FieldPair, value: string) => {
    const next = [...fields];
    next[index] = { ...next[index], [prop]: value };
    update(next);
  };

  return (
    <BaseNode
      id={id}
      title="Remember About Contact"
      icon={<Database size={16} />}
      iconBgColor="bg-pink-600"
      iconColor="text-white"
      borderColor="border-pink-200"
      handleColor="bg-green-500!"
      errors={errors}
    >
      <div className="space-y-4">
        <div className="space-y-3">
          {fields.map((field, index) => (
            <div
              key={index}
              className="relative space-y-2 rounded-lg border border-gray-100 bg-gray-50/40 p-3 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
            >
              {fields.length > 1 && (
                <button
                  onClick={() => update(fields.filter((_, i) => i !== index))}
                  className="absolute right-2 top-2 text-gray-300 transition-colors hover:text-red-500"
                >
                  <Trash2 size={12} />
                </button>
              )}

              <div className="space-y-1">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  Field name
                </Label>
                <Input
                  placeholder="e.g. preferred_language"
                  value={field.key}
                  onFocus={() => setTouched(true)}
                  onChange={(e) =>
                    // This is the key a later condition reads, so it is an
                    // identifier rather than a caption.
                    updateField(index, "key", e.target.value.replace(/[^a-zA-Z0-9_]/g, ""))
                  }
                  className={`h-8 bg-white font-mono text-xs dark:bg-(--card-color) ${
                    (touched || data.forceValidation) && !field.key?.trim() ? "border-red-400" : ""
                  }`}
                />
                {field.key?.trim() && (
                  <p className="text-[10px] text-gray-400">
                    Read it later as{" "}
                    <code className="rounded bg-gray-100 px-1 dark:bg-(--page-body-bg)">
                      {`{{contact.custom_fields.${field.key}}}`}
                    </code>
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  Value
                </Label>
                <Input
                  placeholder="mr, or {{message}}, or {{api_response.city}}"
                  value={field.value ?? ""}
                  onFocus={() => setTouched(true)}
                  onChange={(e) => updateField(index, "value", e.target.value)}
                  className="h-8 bg-white text-xs dark:bg-(--card-color)"
                />
              </div>
            </div>
          ))}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => update([...fields, { key: "", value: "" }])}
          className="h-8 w-full border-dashed border-pink-200 text-[11px] font-semibold text-pink-600 hover:bg-pink-50 dark:border-(--card-border-color) dark:text-pink-400 dark:hover:bg-pink-900/10"
        >
          <Plus size={12} className="mr-1" /> Add field
        </Button>

        <div className="flex gap-2 rounded-md border border-pink-100 bg-pink-50 p-2 dark:border-pink-900/30 dark:bg-pink-900/10">
          <Database size={11} className="mt-0.5 shrink-0 text-pink-500" />
          <p className="text-[10px] leading-tight text-pink-700 dark:text-pink-400">
            Saved <strong>on the contact</strong>, so it is still there in the next
            conversation — which is what a returning-customer branch reads. Use{" "}
            <strong>Set Variable</strong> instead for something only this run needs.
          </p>
        </div>
      </div>
    </BaseNode>
  );
}
