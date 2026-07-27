/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Input } from "@/src/elements/ui/input";
import { Textarea } from "@/src/elements/ui/textarea";
import { useReactFlow } from "@xyflow/react";
import { Braces, Plus, Trash2, Variable } from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { useState } from "react";
import { BaseNode } from "./BaseNode";
import { Label } from "@/src/elements/ui/label";

const AVAILABLE_VARIABLES = [
  "{{message}}", "{{senderNumber}}", "{{recipientNumber}}", "{{timestamp}}",
  "{{contact.name}}", "{{contact_name}}", "{{contactId}}", "{{contact.email}}",
  "{{contact.custom_fields.KEY}}", "{{api_response.KEY}}", "{{webhook_response.message}}",
];

interface VarPair {
  name: string;
  value: string;
}

export function SetVariableNode({ data, id }: any) {
  const { setNodes } = useReactFlow();
  const [touched, setTouched] = useState(false);
  const [showVarPanel, setShowVarPanel] = useState(false);
  const [copiedVar, setCopiedVar] = useState<string | null>(null);
  const [activeValueIndex, setActiveValueIndex] = useState<number | null>(null);

  // Support multiple variable pairs
  const pairs: VarPair[] = Array.isArray(data.variables)
    ? data.variables
    : data.variableName
    ? [{ name: data.variableName || "", value: data.variableValue || "" }]
    : [{ name: "", value: "" }];

  const errors: string[] = [];
  if (touched || data.forceValidation) {
    pairs.forEach((p, i) => {
      if (!p.name || !p.name.trim()) errors.push(`Variable ${i + 1}: name is required.`);
    });
  }

  const update = (newPairs: VarPair[]) => {
    if (!touched) setTouched(true);
    setNodes((nds) =>
      nds.map((node) =>
        node.id === id
          ? { ...node, data: { ...node.data, variables: newPairs, variableName: newPairs[0]?.name, variableValue: newPairs[0]?.value } }
          : node
      )
    );
  };

  const addPair = () => update([...pairs, { name: "", value: "" }]);

  const removePair = (i: number) => update(pairs.filter((_, idx) => idx !== i));

  const updatePair = (i: number, field: keyof VarPair, val: string) => {
    const next = [...pairs];
    next[i] = { ...next[i], [field]: val };
    update(next);
  };

  const copyVar = (v: string) => {
    navigator.clipboard.writeText(v);
    // Insert into focused value field if active
    if (activeValueIndex !== null) {
      const next = [...pairs];
      next[activeValueIndex] = { ...next[activeValueIndex], value: (next[activeValueIndex].value || "") + v };
      update(next);
    }
    setCopiedVar(v);
    setTimeout(() => setCopiedVar(null), 1500);
  };

  return (
    <BaseNode
      id={id}
      title="Set Variable"
      icon={<Braces size={16} />}
      iconBgColor="bg-teal-500"
      iconColor="text-white"
      borderColor="border-teal-200"
      handleColor="bg-green-500!"
      errors={errors}
    >
      <div className="space-y-4">

        {/* Variable pairs */}
        <div className="space-y-3">
          {pairs.map((pair, i) => (
            <div
              key={i}
              className="relative rounded-lg border border-gray-100 dark:border-(--card-border-color) bg-gray-50/40 dark:bg-(--page-body-bg) p-3 space-y-2"
            >
              {/* Remove button */}
              {pairs.length > 1 && (
                <button
                  onClick={() => removePair(i)}
                  className="absolute top-2 right-2 text-gray-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={12} />
                </button>
              )}

              {/* Variable Name */}
              <div className="space-y-1">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  Variable Name
                </Label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-teal-400 font-mono text-xs select-none">{"{"}</span>
                  <Input
                    placeholder="e.g. intent, order_id"
                    value={pair.name}
                    onFocus={() => setTouched(true)}
                    onChange={(e) => updatePair(i, "name", e.target.value.replace(/[^a-zA-Z0-9_.]/g, ""))}
                    className={`h-8 pl-5 pr-5 text-xs bg-white dark:bg-(--card-color) border-gray-200 dark:border-(--card-border-color) font-mono ${(touched || data.forceValidation) && !pair.name?.trim() ? "border-red-400" : ""}`}
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-teal-400 font-mono text-xs select-none">{"}"}</span>
                </div>
                {(touched || data.forceValidation) && !pair.name?.trim() && (
                  <p className="text-[10px] text-red-500">Name is required</p>
                )}
              </div>

              {/* Variable Value */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                    Variable Value
                  </Label>
                  <button
                    onClick={() => { setActiveValueIndex(i); setShowVarPanel((v) => !v); }}
                    className="flex items-center gap-0.5 text-[9px] text-teal-500 hover:text-teal-700 font-semibold transition-colors"
                    title="Insert variable"
                  >
                    <Variable size={10} /> Insert
                  </button>
                </div>
                <Textarea
                  placeholder={`Static text or {{another_variable}}`}
                  value={pair.value}
                  onFocus={() => { setTouched(true); setActiveValueIndex(i); }}
                  onChange={(e) => updatePair(i, "value", e.target.value)}
                  className="min-h-[52px] text-xs resize-none bg-white dark:bg-(--card-color) border-gray-200 dark:border-(--card-border-color) leading-5"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Add another variable */}
        <Button
          variant="outline"
          size="sm"
          onClick={addPair}
          className="w-full h-8 border-dashed border-teal-200 dark:border-(--card-border-color) text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/10 text-[11px] font-semibold"
        >
          <Plus size={12} className="mr-1" /> Add Variable
        </Button>

        {/* Variable picker panel */}
        {showVarPanel && (
          <div className="pt-3 border-t dark:border-(--card-border-color) space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              {activeValueIndex !== null ? `Insert into Variable ${activeValueIndex + 1} value` : "Click to copy"}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {AVAILABLE_VARIABLES.map((v) => (
                <button
                  key={v}
                  onClick={() => copyVar(v)}
                  className={`text-[9px] px-1.5 py-0.5 rounded border transition-all ${
                    copiedVar === v
                      ? "bg-teal-500 border-teal-600 text-white"
                      : "bg-gray-100 dark:bg-(--page-body-bg) text-gray-600 dark:text-gray-400 hover:bg-teal-50 hover:text-teal-600 border-gray-200 dark:border-(--card-border-color)"
                  }`}
                >
                  {copiedVar === v ? "✓ Inserted" : v}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-gray-400">
              Variables are resolved at runtime per-contact.{" "}
              <code className="bg-gray-100 dark:bg-(--page-body-bg) px-1 rounded">{"{{my_var}}"}</code> can be used in later nodes.
            </p>
          </div>
        )}

        {/* Tip */}
        <div className="flex gap-2 p-2 bg-teal-50 dark:bg-teal-900/10 rounded-md border border-teal-100 dark:border-teal-900/30">
          <Braces size={11} className="text-teal-500 shrink-0 mt-0.5" />
          <p className="text-[10px] leading-tight text-teal-700 dark:text-teal-400">
            Values are stored <strong>per-contact</strong> and can reference other variables.
            Use <code className="bg-teal-100 dark:bg-teal-800/30 px-0.5 rounded">{"{{variableName}}"}</code> in any subsequent node.
          </p>
        </div>

      </div>
    </BaseNode>
  );
}
