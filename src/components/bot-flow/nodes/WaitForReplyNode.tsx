/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Input } from "@/src/elements/ui/input";
import { useReactFlow } from "@xyflow/react";
import { MessageSquare } from "lucide-react";
import { useState } from "react";
import { BaseNode } from "./BaseNode";
import { NodeField } from "./NodeField";

export function WaitForReplyNode({ data, id }: any) {
  const { setNodes } = useReactFlow();
  const [touched, setTouched] = useState(false);

  const errors: string[] = [];
  if (touched || data.forceValidation) {
    if (!data.variable_name || !data.variable_name.trim()) {
      errors.push("Variable name is required to store the reply.");
    }
  }

  const updateNodeData = (field: string, value: string | number) => {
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
      title="Wait for Reply"
      icon={<MessageSquare size={18} />}
      iconBgColor="bg-amber-500"
      iconColor="text-white"
      borderColor="border-amber-200"
      handleColor="bg-green-500!"
      errors={errors}
    >
      <NodeField 
        label="Store Reply In" 
        required 
        description="Save the user's response to this variable for use in subsequent nodes."
        error={(touched || data.forceValidation) && !data.variable_name?.trim() ? "Variable name is required." : ""}
      >
        <Input
          placeholder="e.g. user_provided_id"
          value={data.variable_name || ""}
          onFocus={() => setTouched(true)}
          onChange={(e) => updateNodeData("variable_name", e.target.value)}
          className="text-sm bg-gray-50 border-gray-200 focus:bg-white dark:focus:bg-(--page-body-bg) dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
        />
      </NodeField>

      <NodeField
        label="Give up after (mins)"
        description="Leave empty to wait indefinitely. A conversation abandoned days ago otherwise resumes here on any message."
      >
        <Input
          type="number"
          min={0}
          placeholder="No limit"
          value={data.timeout_minutes ?? ""}
          onChange={(e) => updateNodeData("timeout_minutes", e.target.value === "" ? "" : Number(e.target.value))}
          className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
        />
      </NodeField>
    </BaseNode>
  );
}
