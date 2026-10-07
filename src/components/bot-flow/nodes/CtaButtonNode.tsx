/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { useReactFlow } from "@xyflow/react";
import { Zap } from "lucide-react";
import { useState } from "react";
import { BaseNode } from "./BaseNode";
import { NodeField } from "./NodeField";
import { LocalizedInput, LocalizedTextarea } from "./LocalizedField";
import { useFlowLanguage } from "../FlowLanguageContext";
import { defaultValueOf, resolveLocalized, WHATSAPP_LIMITS } from "@/src/lib/contentLanguages";

export function CtaButtonNode({ data, id }: any) {
  const { setNodes } = useReactFlow();
  const { activeLanguage, defaultLanguage } = useFlowLanguage();
  const [touched, setTouched] = useState(false);

  const errors: string[] = [];
  if (touched || data.forceValidation) {
    if (!defaultValueOf(data.text, defaultLanguage).trim()) errors.push("Message text is required.");
    if (!defaultValueOf(data.button_text, defaultLanguage).trim()) errors.push("Button label is required.");
    if (!data.url || !data.url.trim()) errors.push("URL link is required.");
  }

  const updateNodeData = (field: string, value: any) => {
    if (!touched) setTouched(true);
    setNodes((nds) =>
      nds.map((node) =>
        node.id === id
          ? { ...node, data: { ...node.data, [field]: value } }
          : node,
      ),
    );
  };

  return (
    <BaseNode
      id={id}
      title="Call to Action"
      icon={<Zap size={18} />}
      iconBgColor="bg-sky-600"
      iconColor="text-white"
      borderColor="border-sky-200"
      handleColor="bg-green-500!"
      errors={errors}
    >
      <div className="space-y-4">
        <NodeField label="Step Name" description="Identify this step in your flow report.">
          <Input
            placeholder="e.g. Send Launch Portal"
            value={data.name || ""}
            onChange={(e) => updateNodeData("name", e.target.value)}
            className="text-sm bg-gray-50 border-gray-200 focus:bg-gray-50 dark:focus:bg-(--page-body-bg) dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
          />
        </NodeField>
        <NodeField
          label="Message Body"
          required
          error={
            (touched || data.forceValidation) && !defaultValueOf(data.text, defaultLanguage).trim()
              ? "Text is required."
              : ""
          }
        >
          <LocalizedTextarea
            placeholder="Main message text..."
            value={data.text}
            onFocus={() => setTouched(true)}
            onChange={(value) => updateNodeData("text", value)}
            maxLength={WHATSAPP_LIMITS.BODY}
            className="min-h-20 resize-none text-sm bg-gray-50 border-gray-200 focus:bg-gray-50 dark:focus:bg-(--page-body-bg) dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
          />
        </NodeField>

        <NodeField
          label="Button Name"
          required
          error={
            (touched || data.forceValidation) && !defaultValueOf(data.button_text, defaultLanguage).trim()
              ? "Button name is required."
              : ""
          }
        >
          <LocalizedInput
            placeholder="e.g. Visit Website"
            value={data.button_text}
            onFocus={() => setTouched(true)}
            onChange={(value) => updateNodeData("button_text", value)}
            maxLength={WHATSAPP_LIMITS.BUTTON_LABEL}
            className="text-sm bg-gray-50 border-gray-200 focus:bg-gray-50 dark:focus:bg-(--page-body-bg) dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
          />
        </NodeField>

        <NodeField
          label="URL"
          required
          error={
            (touched || data.forceValidation) && !data.url
              ? "URL is required."
              : ""
          }
        >
          <Input
            placeholder="https://example.com"
            value={data.url || ""}
            onFocus={() => setTouched(true)}
            onChange={(e) => updateNodeData("url", e.target.value)}
            className="text-sm bg-gray-50 border-gray-200 focus:bg-gray-50 dark:focus:bg-(--page-body-bg) dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
          />
        </NodeField>

        <div className="pt-2">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            Preview
          </span>
          <div className="mt-2 p-3 bg-gray-50/50 rounded-lg border border-dashed border-gray-200 text-center dark:bg-(--page-body-bg) dark:border-(--card-border-color)">
            <p className="text-[11px] text-gray-600 mb-2 truncate dark:text-gray-400">
              {resolveLocalized(data.text, activeLanguage, defaultLanguage) || "Compose your message..."}
            </p>
            <Button
              size="sm"
              className="w-full bg-primary hover:bg-primary h-8 text-[11px] font-bold text-white shadow-sm transition-all active:scale-95"
            >
              {resolveLocalized(data.button_text, activeLanguage, defaultLanguage) || "Visit our site"}
            </Button>
          </div>
        </div>
      </div>
    </BaseNode>
  );
}
