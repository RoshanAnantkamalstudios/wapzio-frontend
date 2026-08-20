/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Input } from "@/src/elements/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { Textarea } from "@/src/elements/ui/textarea";
import { Handle, Position, useReactFlow } from "@xyflow/react";
import { Globe, Plus, Trash2, Variable } from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { useState } from "react";
import { BaseNode } from "./BaseNode";
import { Label } from "@/src/elements/ui/label";

const AVAILABLE_VARIABLES = [
  "{{message}}", "{{messageType}}", "{{senderNumber}}", "{{recipientNumber}}",
  "{{timestamp}}", "{{contact.name}}", "{{contact_name}}", "{{contactId}}",
  "{{contact.email}}", "{{contact.custom_fields.KEY}}", "{{api_status}}",
  "{{api_response.KEY}}", "{{webhook_status}}", "{{webhook_response.message}}",
];

const DEFAULT_BODY = `{
  "key": "value"
}`;

export function WebhookNode({ data, id }: any) {
  const { setNodes } = useReactFlow();
  const [touched, setTouched] = useState(false);
  const [showVarPanel, setShowVarPanel] = useState(false);
  const [copiedVar, setCopiedVar] = useState<string | null>(null);

  const errors: string[] = [];
  if (touched || data.forceValidation) {
    if (!data.url || !data.url.trim()) {
      errors.push("Webhook URL is required.");
    }
  }

  const updateNodeData = (field: string, value: any) => {
    if (!touched) setTouched(true);
    setNodes((nds) => nds.map((node) => (node.id === id ? { ...node, data: { ...node.data, [field]: value } } : node)));
  };

  // --- Headers helpers ---
  const headersList: { key: string; value: string }[] = Array.isArray(data.headers)
    ? data.headers
    : typeof data.headers === "object" && data.headers !== null
    ? Object.entries(data.headers).map(([k, v]) => ({ key: k, value: String(v) }))
    : [];

  const addHeader = () => updateNodeData("headers", [...headersList, { key: "", value: "" }]);
  const removeHeader = (i: number) => updateNodeData("headers", headersList.filter((_, idx) => idx !== i));
  const updateHeader = (i: number, field: "key" | "value", val: string) => {
    const list = [...headersList];
    list[i] = { ...list[i], [field]: val };
    updateNodeData("headers", list);
  };

  // --- Query Params helpers ---
  const paramsList: { key: string; value: string }[] = Array.isArray(data.queryParams) ? data.queryParams : [];
  const addParam = () => updateNodeData("queryParams", [...paramsList, { key: "", value: "" }]);
  const removeParam = (i: number) => updateNodeData("queryParams", paramsList.filter((_, idx) => idx !== i));
  const updateParam = (i: number, field: "key" | "value", val: string) => {
    const list = [...paramsList];
    list[i] = { ...list[i], [field]: val };
    updateNodeData("queryParams", list);
  };

  const method = data.method || "POST";
  const showBody = method === "POST" || method === "PUT" || method === "PATCH";

  const copyVar = (v: string) => {
    navigator.clipboard.writeText(v);
    setCopiedVar(v);
    setTimeout(() => setCopiedVar(null), 1500);
  };

  return (
    <BaseNode id={id} title="HTTP Request" icon={<Globe size={18} />} iconBgColor="bg-blue-600" iconColor="text-white" borderColor="border-blue-200" handleColor="bg-green-500!" errors={errors}>
      <div className="space-y-4">

        {/* Method + URL row */}
        <div className="space-y-1">
          <Label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Method &amp; URL</Label>
          <div className="flex items-center gap-2">
            <Select value={method} onValueChange={(v) => updateNodeData("method", v)}>
              <SelectTrigger className="w-[90px] shrink-0 h-9 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color) font-bold text-blue-600">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="dark:bg-(--card-color)">
                {["GET", "POST", "PUT", "PATCH", "DELETE"].map((m) => (
                  <SelectItem key={m} value={m} className="text-xs dark:hover:bg-(--table-hover)">{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="relative flex-1">
              <Input
                placeholder="https://api.example.com/endpoint"
                value={data.url || ""}
                onFocus={() => setTouched(true)}
                onChange={(e) => updateNodeData("url", e.target.value)}
                className={`h-9 text-xs pr-8 bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color) ${(touched || data.forceValidation) && !data.url?.trim() ? "border-red-400" : ""}`}
              />
              <button
                type="button"
                onClick={() => setShowVarPanel((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-500 transition-colors"
                title="Insert variable"
              >
                <Variable size={13} />
              </button>
            </div>
          </div>
          {(touched || data.forceValidation) && !data.url?.trim() && (
            <p className="text-[10px] text-red-500">URL is required.</p>
          )}
        </div>

        {/* Reliability */}
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Timeout (ms)</Label>
            <Input
              type="number"
              min={1000}
              max={30000}
              placeholder="8000"
              value={data.timeout_ms ?? ""}
              onChange={(e) => updateNodeData("timeout_ms", e.target.value === "" ? "" : Number(e.target.value))}
              className="h-9 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Retries</Label>
            <Input
              type="number"
              min={0}
              max={3}
              placeholder="0"
              value={data.retries ?? ""}
              onChange={(e) => updateNodeData("retries", e.target.value === "" ? "" : Number(e.target.value))}
              className="h-9 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
            />
            <p className="text-[10px] text-gray-400">Leave at 0 for anything that creates a record.</p>
          </div>
        </div>

        {/* Response Variable */}
        <div className="space-y-1">
          <Label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Response Variable</Label>
          <div className="relative">
            <Input
              placeholder="response"
              value={data.responseVariable || ""}
              onChange={(e) => updateNodeData("responseVariable", e.target.value)}
              className="h-9 text-xs pr-8 bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
            />
            <Variable size={13} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          <p className="text-[10px] text-gray-400">Access response as <code className="bg-gray-100 dark:bg-(--page-body-bg) px-1 rounded">{"{{"}response.KEY{"}}"}</code></p>
        </div>

        {/* Headers */}
        <div className="space-y-2 pt-3 border-t dark:border-(--card-border-color)">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Headers</span>
            <Button variant="ghost" size="sm" onClick={addHeader} className="h-6 px-2 text-[10px] font-bold text-primary hover:text-primary bg-primary/10 hover:bg-primary/15">
              <Plus size={10} className="mr-0.5" /> Add Header
            </Button>
          </div>
          <div className="space-y-1.5">
            {headersList.map((h, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <Input placeholder="Key" value={h.key} onChange={(e) => updateHeader(i, "key", e.target.value)} className="h-8 text-xs bg-gray-50 dark:bg-(--page-body-bg) border-gray-200 dark:border-(--card-border-color)" />
                <Input placeholder="Value" value={h.value} onChange={(e) => updateHeader(i, "value", e.target.value)} className="h-8 text-xs bg-gray-50 dark:bg-(--page-body-bg) border-gray-200 dark:border-(--card-border-color)" />
                <button onClick={() => removeHeader(i)} className="shrink-0 text-gray-300 hover:text-red-500 transition-colors">
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
            {headersList.length === 0 && <p className="text-[10px] text-gray-400 italic">No headers added</p>}
          </div>
        </div>

        {/* Query Params */}
        <div className="space-y-2 pt-3 border-t dark:border-(--card-border-color)">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Parameters</span>
            <Button variant="ghost" size="sm" onClick={addParam} className="h-6 px-2 text-[10px] font-bold text-primary hover:text-primary bg-primary/10 hover:bg-primary/15">
              <Plus size={10} className="mr-0.5" /> Add Parameter
            </Button>
          </div>
          <div className="space-y-1.5">
            {paramsList.map((p, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <Input placeholder="Key" value={p.key} onChange={(e) => updateParam(i, "key", e.target.value)} className="h-8 text-xs bg-gray-50 dark:bg-(--page-body-bg) border-gray-200 dark:border-(--card-border-color)" />
                <Input placeholder="Value" value={p.value} onChange={(e) => updateParam(i, "value", e.target.value)} className="h-8 text-xs bg-gray-50 dark:bg-(--page-body-bg) border-gray-200 dark:border-(--card-border-color)" />
                <button onClick={() => removeParam(i)} className="shrink-0 text-gray-300 hover:text-red-500 transition-colors">
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
            {paramsList.length === 0 && <p className="text-[10px] text-gray-400 italic">No parameters added</p>}
          </div>
        </div>

        {/* Request Body (JSON) */}
        {showBody && (
          <div className="space-y-2 pt-3 border-t dark:border-(--card-border-color)">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Request Body (JSON)</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowVarPanel((v) => !v)}
                className="h-6 px-2 text-[10px] font-bold text-gray-500 hover:text-blue-600 bg-gray-100 hover:bg-blue-50 dark:bg-(--page-body-bg)"
              >
                <Variable size={10} className="mr-0.5" /> Variables
              </Button>
            </div>
            <Textarea
              value={data.bodyJson ?? DEFAULT_BODY}
              onChange={(e) => updateNodeData("bodyJson", e.target.value)}
              placeholder={DEFAULT_BODY}
              className="min-h-[120px] text-xs font-mono resize-none bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color) leading-5"
              spellCheck={false}
            />
          </div>
        )}

        {/* Variables Panel */}
        {showVarPanel && (
          <div className="pt-3 border-t dark:border-(--card-border-color) space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Click to copy variable</p>
            <div className="flex flex-wrap gap-1.5">
              {AVAILABLE_VARIABLES.map((v) => (
                <button
                  key={v}
                  onClick={() => copyVar(v)}
                  className={`text-[9px] px-1.5 py-0.5 rounded border transition-all ${
                    copiedVar === v
                      ? "bg-green-500 border-green-600 text-white"
                      : "bg-gray-100 dark:bg-(--page-body-bg) text-gray-600 dark:text-gray-400 hover:bg-blue-100 hover:text-blue-600 border-gray-200 dark:border-(--card-border-color)"
                  }`}
                  title="Click to copy"
                >
                  {copiedVar === v ? "Copied!" : v}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-gray-400">Use <code className="bg-gray-100 dark:bg-(--page-body-bg) px-1 rounded">{`{{variable}}`}</code> syntax to map dynamic values.</p>
          </div>
        )}

        {/* Failure outlet. With no line drawn from here the flow stops on failure,
            exactly as it did before this outlet existed. */}
        <div className="relative rounded-md border border-red-100 bg-red-50/50 px-2.5 py-2 dark:border-red-900/30 dark:bg-red-900/10">
          <div className="pr-3">
            <div className="text-[11px] font-semibold text-red-600 dark:text-red-400">If the call fails</div>
            <div className="text-[10px] leading-tight text-gray-500">Timed out, unreachable, or an error response.</div>
          </div>
          <Handle
            type="source"
            position={Position.Right}
            id="error"
            className="w-3! h-3! border-2! border-white! dark:border-dark-gray! shadow-sm bg-red-500! absolute top-1/2! -right-3! transform -translate-y-1/2!"
          />
        </div>

      </div>
    </BaseNode>
  );
}
