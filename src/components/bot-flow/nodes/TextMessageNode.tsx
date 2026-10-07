/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useReactFlow } from "@xyflow/react";
import { MessageSquareText } from "lucide-react";
import { useState } from "react";
import { BaseNode } from "./BaseNode";
import { NodeField } from "./NodeField";
import { LocalizedTextarea } from "./LocalizedField";
import { useFlowLanguage } from "../FlowLanguageContext";
import { defaultValueOf, WHATSAPP_LIMITS } from "@/src/lib/contentLanguages";

export function TextMessageNode({ data, id }: any) {
  const { setNodes } = useReactFlow();
  const { defaultLanguage } = useFlowLanguage();
  const [touched, setTouched] = useState(false);

  /*
   * Validation reads the DEFAULT language, not the tab being edited.
   *
   * A half-translated flow is publishable — the engine falls back — so a blank
   * Marathi tab is not an error. A blank default IS: there is then no text in
   * any language for the fallback chain to land on.
   */
  const sourceText = defaultValueOf(data.message, defaultLanguage);
  const errors: string[] = [];
  if (touched || data.forceValidation) {
    if (!sourceText.trim()) errors.push("The message body must contain text before saving.");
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
      title="Send Message"
      icon={<MessageSquareText size={18} />}
      iconBgColor="bg-indigo-400"
      iconColor="text-white"
      borderColor="border-indigo-200"
      handleColor="bg-green-500!"
      errors={errors}
    >
      <NodeField label="Response Body" required error={(touched || data.forceValidation) && !sourceText.trim() ? "Response text is required." : ""}>
        <LocalizedTextarea
          placeholder="Compose your automated response..."
          value={data.message}
          onFocus={() => setTouched(true)}
          onChange={(value) => updateNodeData("message", value)}
          maxLength={WHATSAPP_LIMITS.BODY}
          className="min-h-25 resize-none text-sm bg-gray-50 border-gray-200 focus:bg-white dark:bg-(--page-body-bg) dark:border-(--card-border-color) dark:focus:bg-(--page-body-bg)"
        />
      </NodeField>
    </BaseNode>
  );
}
