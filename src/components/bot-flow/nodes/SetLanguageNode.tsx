/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Label } from "@/src/elements/ui/label";
import { Input } from "@/src/elements/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import { cn } from "@/src/lib/utils";
import { useReactFlow } from "@xyflow/react";
import { Languages } from "lucide-react";
import { useState } from "react";
import { BaseNode } from "./BaseNode";
import { NodeField } from "./NodeField";
import { LocalizedTextarea } from "./LocalizedField";
import { useFlowLanguage } from "../FlowLanguageContext";
import { CONTENT_LANGUAGE_MAP, languageLabel } from "@/src/lib/contentLanguages";

/**
 * Asks the contact which language to talk to them in, or stamps one outright.
 *
 * Dropped at the top of a flow this is the whole feature from a contact's point
 * of view: one question, answered once, and every message from then on — this
 * flow, the next flow, campaigns, the AI chatbot — arrives in their language.
 *
 * Deliberately NOT a branch. The temptation is to fork the canvas three ways,
 * one arm per language, and that is the design this replaces: it triples every
 * flow, and the second a tenant edits one arm the other two drift. The flow
 * stays a single path; only the words change.
 */
export function SetLanguageNode({ data, id }: any) {
  const { setNodes } = useReactFlow();
  const { languages, defaultLanguage, isMultilingual } = useFlowLanguage();
  const [touched, setTouched] = useState(false);

  const mode = data.mode === "set" ? "set" : "ask";

  // No explicit list means "whatever the account has switched on", which is what
  // a tenant almost always wants and which keeps working when they add a fourth
  // language later without reopening every flow.
  const selected: string[] =
    Array.isArray(data.languages) && data.languages.length > 0 ? data.languages : languages;

  const errors: string[] = [];
  if (touched || data.forceValidation) {
    if (mode === "set" && !data.language && !data.language_variable) {
      errors.push("Pick a language to set, or a variable to read it from.");
    }
    if (mode === "ask" && selected.length < 2) {
      errors.push("Offer at least two languages, or use Set directly instead.");
    }
  }

  const updateNodeData = (field: string, value: any) => {
    if (!touched) setTouched(true);
    setNodes((nds) =>
      nds.map((node) => (node.id === id ? { ...node, data: { ...node.data, [field]: value } } : node)),
    );
  };

  const toggleLanguage = (code: string) => {
    const next = selected.includes(code)
      ? selected.filter((c) => c !== code)
      : [...languages.filter((c) => selected.includes(c) || c === code)];
    updateNodeData("languages", next);
  };

  return (
    <BaseNode
      id={id}
      title="Ask Language"
      icon={<Languages size={18} />}
      iconBgColor="bg-sky-500"
      iconColor="text-white"
      borderColor="border-sky-200"
      handleColor="bg-sky-500!"
      errors={errors}
    >
      {!isMultilingual && (
        <div className="rounded-lg border border-amber-100/60 bg-amber-50/50 p-2.5 text-[11px] leading-relaxed text-amber-800 dark:border-amber-950/30 dark:bg-amber-950/10 dark:text-amber-400">
          Only one language is switched on for this account, so this node will stamp it and move
          on without asking. Add a language under Settings to make it a real choice.
        </div>
      )}

      <NodeField label="Behaviour">
        <Select value={mode} onValueChange={(value) => updateNodeData("mode", value)}>
          <SelectTrigger className="h-9 w-full text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ask">Ask the contact to choose</SelectItem>
            <SelectItem value="set">Set a language without asking</SelectItem>
          </SelectContent>
        </Select>
      </NodeField>

      {mode === "ask" ? (
        <>
          <NodeField
            label="Prompt"
            description="Shown in every language at once — the person reading it cannot be assumed to read the current one."
          >
            <LocalizedTextarea
              value={data.prompt_message}
              onFocus={() => setTouched(true)}
              onChange={(value) => updateNodeData("prompt_message", value)}
              placeholder={selected.map((code) => languageLabel(code)).join(" / ")}
              className="min-h-16 resize-none text-sm bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
            />
          </NodeField>

          <NodeField
            label="Offer these languages"
            description={
              selected.length > 3
                ? "More than three options, so this is sent as a selection list rather than buttons."
                : "Three or fewer, so this is sent as reply buttons."
            }
          >
            <div className="flex flex-wrap gap-1.5">
              {languages.map((code) => {
                const isOn = selected.includes(code);
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => toggleLanguage(code)}
                    title={CONTENT_LANGUAGE_MAP[code]?.label || code}
                    className={cn(
                      "rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
                      isOn
                        ? "border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400"
                        : "border-gray-200 text-gray-400 hover:border-gray-300 dark:border-(--card-border-color)",
                    )}
                  >
                    {languageLabel(code)}
                  </button>
                );
              })}
            </div>
          </NodeField>

          <NodeField label="Give up after (minutes)" description="Leave empty to wait indefinitely.">
            <Input
              type="number"
              value={data.timeout_minutes ?? ""}
              onChange={(e) => updateNodeData("timeout_minutes", e.target.value)}
              placeholder="e.g. 10"
              className="h-9 text-sm bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
            />
          </NodeField>
        </>
      ) : (
        <>
          <NodeField label="Set the contact to">
            <Select
              value={data.language || ""}
              onValueChange={(value) => {
                updateNodeData("language", value);
                updateNodeData("language_variable", "");
              }}
            >
              <SelectTrigger className="h-9 w-full text-sm">
                <SelectValue placeholder="Pick a language" />
              </SelectTrigger>
              <SelectContent>
                {languages.map((code) => (
                  <SelectItem key={code} value={code}>
                    {languageLabel(code)}
                    {code === defaultLanguage ? " (default)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </NodeField>

          <NodeField
            label="…or read it from a variable"
            description="A language code carried in from a CRM, an API step or a campaign. An unrecognised value leaves the contact as they were."
          >
            <Input
              value={data.language_variable || ""}
              onFocus={() => setTouched(true)}
              onChange={(e) => updateNodeData("language_variable", e.target.value)}
              placeholder="{{crm_language}}"
              className="h-9 text-sm bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
            />
          </NodeField>
        </>
      )}

      <div className="rounded-lg border border-gray-100 bg-gray-50/60 p-2.5 dark:border-(--card-border-color) dark:bg-(--page-body-bg)">
        <Label className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
          What this changes
        </Label>
        <p className="mt-1 text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">
          The choice is saved on the contact, so every later message — this flow, other flows,
          campaigns and the AI chatbot — uses it too. The rest of this flow switches straight away.
        </p>
      </div>
    </BaseNode>
  );
}
