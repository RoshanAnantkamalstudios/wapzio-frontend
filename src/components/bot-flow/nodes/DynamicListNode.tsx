/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { Switch } from "@/src/elements/ui/switch";
import { Textarea } from "@/src/elements/ui/textarea";
import { usePreviewDynamicListMutation } from "@/src/redux/api/automationApi";
import { Handle, Position, useReactFlow } from "@xyflow/react";
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronRight, ListChecks, Loader2, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { BaseNode } from "./BaseNode";
import { NodeField } from "./NodeField";

// Meta's own ceilings. Shown in the editor so the author is not surprised by a
// message that WhatsApp silently refuses.
const LIMITS = {
  MAX_ROWS: 10,
  ROW_TITLE: 24,
  ROW_DESCRIPTION: 72,
  BUTTON_LABEL: 20,
  HEADER: 60,
  BODY: 1024,
  FOOTER: 60,
};

type KV = { key: string; value: string };

type PreviewRow = { title: string; description: string; value: string };

type PreviewState = {
  ok: boolean;
  message: string;
  rows?: PreviewRow[];
  total?: number;
  durationMs?: number;
  status?: number | null;
  warnings?: string[];
  responseKeys?: string[];
};

const toKVList = (value: any): KV[] => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === "object") return Object.entries(value).map(([key, val]) => ({ key, value: String(val) }));
  return [];
};

export function DynamicListNode({ data, id }: any) {
  const { setNodes } = useReactFlow();
  const [touched, setTouched] = useState(false);
  const [showSource, setShowSource] = useState(true);
  const [showMapping, setShowMapping] = useState(true);
  const [showMessage, setShowMessage] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [preview, setPreview] = useState<PreviewState | null>(null);

  const [previewDynamicList, { isLoading: isTesting }] = usePreviewDynamicListMutation();

  const method = data.method || "GET";
  const pagingEnabled = data.enable_paging !== false;
  const headersList = toKVList(data.headers);
  const paramsList = toKVList(data.queryParams);

  const errors: string[] = [];
  if (touched || data.forceValidation) {
    if (!data.url || !String(data.url).trim()) errors.push("The source URL is required.");
    if (!data.body_text || !String(data.body_text).trim()) errors.push("The message text is required.");
  }

  const updateNodeData = (field: string, value: any) => {
    if (!touched) setTouched(true);
    setNodes((nds) => nds.map((node) => (node.id === id ? { ...node, data: { ...node.data, [field]: value } } : node)));
  };

  // Sensible starting point so a freshly dropped node is already valid apart
  // from the URL, and so the timeout outlet has a route to follow.
  useEffect(() => {
    const defaults: Record<string, any> = {};
    if (data.method === undefined) defaults.method = "GET";
    if (data.variable_prefix === undefined) defaults.variable_prefix = "selected";
    if (data.button_text === undefined) defaults.button_text = "Select";
    if (data.section_title === undefined) defaults.section_title = "Options";
    if (data.body_text === undefined) defaults.body_text = "Please choose an option";
    if (data.enable_paging === undefined) defaults.enable_paging = true;
    if (data.more_row_title === undefined) defaults.more_row_title = "Show more";
    if (data.timeout_minutes === undefined) defaults.timeout_minutes = 15;
    if (data.timeout_ms === undefined) defaults.timeout_ms = 8000;
    if (data.fallback_route === undefined) defaults.fallback_route = "timeout";

    if (Object.keys(defaults).length > 0) {
      setNodes((nds) => nds.map((node) => (node.id === id ? { ...node, data: { ...node.data, ...defaults } } : node)));
    }
    // Runs once on mount: these are creation defaults, not reactive values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateKV = (field: "headers" | "queryParams", index: number, part: "key" | "value", value: string) => {
    const list = [...toKVList(data[field])];
    if (!list[index]) return;
    list[index] = { ...list[index], [part]: value };
    updateNodeData(field, list);
  };

  const addKV = (field: "headers" | "queryParams") => updateNodeData(field, [...toKVList(data[field]), { key: "", value: "" }]);

  const removeKV = (field: "headers" | "queryParams", index: number) =>
    updateNodeData(field, toKVList(data[field]).filter((_: KV, i: number) => i !== index));

  const runTest = async () => {
    if (!data.url || !String(data.url).trim()) {
      setTouched(true);
      setPreview({ ok: false, message: "Enter the source URL first." });
      return;
    }

    setPreview(null);

    try {
      const response: any = await previewDynamicList({
        url: data.url,
        method,
        headers: headersList,
        queryParams: paramsList,
        bodyJson: data.bodyJson,
        items_path: data.items_path,
        title_path: data.title_path,
        description_path: data.description_path,
        value_path: data.value_path,
        page_size: data.page_size,
        enable_paging: pagingEnabled,
        timeout_ms: data.timeout_ms,
        retries: data.retries,
      }).unwrap();

      setPreview({
        ok: true,
        message: `${response?.data?.total ?? 0} option(s) found in ${response?.data?.duration_ms ?? 0}ms.`,
        rows: response?.data?.preview_rows || [],
        total: response?.data?.total,
        durationMs: response?.data?.duration_ms,
        status: response?.data?.status,
        warnings: response?.data?.warnings || [],
      });
    } catch (error: any) {
      const payload = error?.data || {};
      setPreview({
        ok: false,
        message: payload.message || "The test could not be completed.",
        status: payload?.data?.status ?? null,
        durationMs: payload?.data?.duration_ms,
        responseKeys: payload?.data?.response_keys || [],
      });
    }
  };

  const sectionToggle = (open: boolean, setOpen: (next: boolean) => void, label: string) => (
    <button
      type="button"
      onClick={() => setOpen(!open)}
      className="flex w-full items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
    >
      {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
      {label}
    </button>
  );

  const outlet = (handleId: string, title: string, description: string, dotClass: string) => (
    <div className="relative rounded-md border border-gray-100 bg-gray-50/60 px-2.5 py-2 dark:border-(--card-border-color) dark:bg-black/10">
      <div className="pr-3">
        <div className="text-[11px] font-semibold text-gray-700 dark:text-gray-300">{title}</div>
        <div className="text-[10px] leading-tight text-gray-500">{description}</div>
      </div>
      <Handle
        type="source"
        position={Position.Right}
        id={handleId}
        className={`w-3! h-3! border-2! border-white! dark:border-dark-gray! shadow-sm absolute top-1/2! -right-3! transform -translate-y-1/2! ${dotClass}`}
      />
    </div>
  );

  return (
    <BaseNode
      id={id}
      title="Live Options List"
      icon={<ListChecks size={18} />}
      iconBgColor="bg-fuchsia-600"
      iconColor="text-white"
      borderColor="border-fuchsia-200"
      handleColor="bg-fuchsia-500!"
      showOutHandle={false}
      errors={errors}
    >
      <div className="space-y-4">
        <p className="rounded-md border border-fuchsia-100 bg-fuchsia-50/60 px-2.5 py-2 text-[10px] leading-tight text-fuchsia-700 dark:border-fuchsia-900/30 dark:bg-fuchsia-900/10 dark:text-fuchsia-300">
          Rows are fetched from your server the moment this message is sent, and the id you send back with each row is what the tap returns.
        </p>

        {/* ---------------- Source ---------------- */}
        <div className="space-y-3">
          {sectionToggle(showSource, setShowSource, "Where the options come from")}

          {showSource && (
            <div className="space-y-3">
              <NodeField
                label="Source URL"
                required
                description="Use {{ws.key}} for workspace variables and {{variable}} for flow values."
                error={(touched || data.forceValidation) && !String(data.url || "").trim() ? "URL is required." : ""}
              >
                <Input
                  placeholder="https://{{ws.erp_base}}/api/doctors?date={{selected_date_id}}"
                  value={data.url || ""}
                  onFocus={() => setTouched(true)}
                  onChange={(e) => updateNodeData("url", e.target.value)}
                  className="text-xs bg-gray-50 border-gray-200 focus:bg-white dark:bg-(--page-body-bg) dark:border-(--card-border-color) dark:focus:bg-(--page-body-bg)"
                />
              </NodeField>

              <div className="grid grid-cols-2 gap-2">
                <NodeField label="Method">
                  <Select value={method} onValueChange={(value) => updateNodeData("method", value)}>
                    <SelectTrigger className="h-8 w-full text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="dark:bg-(--card-color)">
                      <SelectItem value="GET">GET</SelectItem>
                      <SelectItem value="POST">POST</SelectItem>
                    </SelectContent>
                  </Select>
                </NodeField>
                <NodeField label="Timeout (ms)" description="1000 – 30000">
                  <Input
                    type="number"
                    min={1000}
                    max={30000}
                    placeholder="8000"
                    value={data.timeout_ms ?? ""}
                    onChange={(e) => updateNodeData("timeout_ms", e.target.value === "" ? "" : Number(e.target.value))}
                    className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                  />
                </NodeField>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Headers</span>
                  <Button variant="ghost" size="sm" onClick={() => addKV("headers")} className="h-6 px-2 text-[10px] font-bold text-primary hover:text-primary bg-primary/10 hover:bg-primary/10">
                    <Plus size={12} className="mr-1" /> Add
                  </Button>
                </div>
                {headersList.map((header: KV, index: number) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input placeholder="Authorization" value={header.key} onChange={(e) => updateKV("headers", index, "key", e.target.value)} className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)" />
                    <Input placeholder="Bearer {{ws.erp_key}}" value={header.value} onChange={(e) => updateKV("headers", index, "value", e.target.value)} className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)" />
                    <Button variant="ghost" size="icon" onClick={() => removeKV("headers", index)} className="h-8 w-8 shrink-0 text-gray-400 hover:text-red-500">
                      <Trash2 size={14} />
                    </Button>
                  </div>
                ))}
                {headersList.length === 0 && <p className="text-[10px] italic text-gray-400">No headers added</p>}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={runTest}
                disabled={isTesting}
                className="h-8 w-full border-dashed border-fuchsia-200 text-[11px] text-fuchsia-600 hover:bg-fuchsia-50 dark:border-fuchsia-900/30 dark:hover:bg-fuchsia-900/20"
              >
                {isTesting ? <Loader2 size={12} className="mr-1 animate-spin" /> : <CheckCircle2 size={12} className="mr-1" />}
                {isTesting ? "Calling your server…" : "Test connection"}
              </Button>

              {preview && (
                <div
                  className={`rounded-md border px-2.5 py-2 text-[10px] leading-tight ${
                    preview.ok
                      ? "border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-900/30 dark:bg-emerald-900/10 dark:text-emerald-300"
                      : "border-red-200 bg-red-50/70 text-red-700 dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-300"
                  }`}
                >
                  <div className="flex items-start gap-1.5 font-semibold">
                    {preview.ok ? <CheckCircle2 size={12} className="mt-px shrink-0" /> : <AlertTriangle size={12} className="mt-px shrink-0" />}
                    <span>{preview.message}</span>
                  </div>

                  {preview.ok && preview.rows && preview.rows.length > 0 && (
                    <ul className="mt-1.5 space-y-1">
                      {preview.rows.map((row, index) => (
                        <li key={index} className="rounded bg-white/70 px-1.5 py-1 dark:bg-black/20">
                          <span className="font-semibold">{row.title}</span>
                          {row.description ? <span className="text-gray-500"> — {row.description}</span> : null}
                          <div className="text-[9px] text-gray-500">id sent back: {row.value}</div>
                        </li>
                      ))}
                    </ul>
                  )}

                  {preview.responseKeys && preview.responseKeys.length > 0 && (
                    <div className="mt-1.5">Top-level keys in the response: {preview.responseKeys.join(", ")}</div>
                  )}

                  {preview.warnings && preview.warnings.length > 0 && (
                    <ul className="mt-1.5 list-disc space-y-0.5 pl-3.5 text-amber-700 dark:text-amber-400">
                      {preview.warnings.map((warning, index) => (
                        <li key={index}>{warning}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ---------------- Mapping ---------------- */}
        <div className="space-y-3 border-t pt-3 dark:border-(--card-border-color)">
          {sectionToggle(showMapping, setShowMapping, "Which fields to show")}

          {showMapping && (
            <div className="space-y-3">
              <NodeField label="Path to the list" description="Leave empty if the response is the list itself.">
                <Input
                  placeholder="data.doctors"
                  value={data.items_path || ""}
                  onChange={(e) => updateNodeData("items_path", e.target.value)}
                  className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                />
              </NodeField>

              <div className="grid grid-cols-2 gap-2">
                <NodeField label="Row title field" description={`Max ${LIMITS.ROW_TITLE} chars`}>
                  <Input
                    placeholder="name"
                    value={data.title_path || ""}
                    onChange={(e) => updateNodeData("title_path", e.target.value)}
                    className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                  />
                </NodeField>
                <NodeField label="Row id field" description="Comes back on tap">
                  <Input
                    placeholder="doctor_id"
                    value={data.value_path || ""}
                    onChange={(e) => updateNodeData("value_path", e.target.value)}
                    className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                  />
                </NodeField>
              </div>

              <NodeField label="Row sub-text field" description={`Optional. Max ${LIMITS.ROW_DESCRIPTION} chars`}>
                <Input
                  placeholder="specialty"
                  value={data.description_path || ""}
                  onChange={(e) => updateNodeData("description_path", e.target.value)}
                  className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                />
              </NodeField>

              <NodeField
                label="Store the choice as"
                description={`Creates {{${data.variable_prefix || "selected"}_id}} and {{${data.variable_prefix || "selected"}_title}}.`}
              >
                <Input
                  placeholder="selected"
                  value={data.variable_prefix || ""}
                  onChange={(e) => updateNodeData("variable_prefix", e.target.value)}
                  className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                />
              </NodeField>
            </div>
          )}
        </div>

        {/* ---------------- Message ---------------- */}
        <div className="space-y-3 border-t pt-3 dark:border-(--card-border-color)">
          {sectionToggle(showMessage, setShowMessage, "What the patient sees")}

          {showMessage && (
            <div className="space-y-3">
              <NodeField label="Header" description={`Optional. Max ${LIMITS.HEADER} chars`}>
                <Input
                  placeholder="Choose a doctor"
                  value={data.header_text || ""}
                  onChange={(e) => updateNodeData("header_text", e.target.value)}
                  className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                />
              </NodeField>

              <NodeField
                label="Message text"
                required
                error={(touched || data.forceValidation) && !String(data.body_text || "").trim() ? "Message text is required." : ""}
              >
                <Textarea
                  placeholder="Here are the doctors available today."
                  value={data.body_text || ""}
                  onFocus={() => setTouched(true)}
                  onChange={(e) => updateNodeData("body_text", e.target.value)}
                  className="min-h-[56px] resize-none text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                />
              </NodeField>

              <div className="grid grid-cols-2 gap-2">
                <NodeField label="Button label" description={`Max ${LIMITS.BUTTON_LABEL} chars`}>
                  <Input
                    placeholder="Select"
                    value={data.button_text || ""}
                    onChange={(e) => updateNodeData("button_text", e.target.value)}
                    className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                  />
                </NodeField>
                <NodeField label="Section title">
                  <Input
                    placeholder="Options"
                    value={data.section_title || ""}
                    onChange={(e) => updateNodeData("section_title", e.target.value)}
                    className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                  />
                </NodeField>
              </div>

              <NodeField label="Footer" description={`Optional. Max ${LIMITS.FOOTER} chars`}>
                <Input
                  placeholder="Tap an option to continue"
                  value={data.footer_text || ""}
                  onChange={(e) => updateNodeData("footer_text", e.target.value)}
                  className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                />
              </NodeField>
            </div>
          )}
        </div>

        {/* ---------------- Advanced ---------------- */}
        <div className="space-y-3 border-t pt-3 dark:border-(--card-border-color)">
          {sectionToggle(showAdvanced, setShowAdvanced, "Paging, waiting and fallbacks")}

          {showAdvanced && (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-md border border-gray-100 bg-gray-50/60 px-2.5 py-2 dark:border-(--card-border-color) dark:bg-black/10">
                <div className="pr-2">
                  <Label className="text-[11px] font-semibold text-gray-700 dark:text-gray-300">Add a “Show more” row</Label>
                  <p className="text-[10px] leading-tight text-gray-500">WhatsApp allows only {LIMITS.MAX_ROWS} rows per message.</p>
                </div>
                <Switch checked={pagingEnabled} onCheckedChange={(checked: boolean) => updateNodeData("enable_paging", checked)} />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <NodeField label="Rows per page" description={`Max ${pagingEnabled ? LIMITS.MAX_ROWS - 1 : LIMITS.MAX_ROWS}`}>
                  <Input
                    type="number"
                    min={1}
                    max={pagingEnabled ? LIMITS.MAX_ROWS - 1 : LIMITS.MAX_ROWS}
                    placeholder={String(pagingEnabled ? LIMITS.MAX_ROWS - 1 : LIMITS.MAX_ROWS)}
                    value={data.page_size ?? ""}
                    onChange={(e) => updateNodeData("page_size", e.target.value === "" ? "" : Number(e.target.value))}
                    className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                  />
                </NodeField>
                <NodeField label="“Show more” label">
                  <Input
                    placeholder="Show more"
                    value={data.more_row_title || ""}
                    onChange={(e) => updateNodeData("more_row_title", e.target.value)}
                    className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                  />
                </NodeField>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <NodeField label="Expire after (mins)" description="Slots go stale quickly.">
                  <Input
                    type="number"
                    min={0}
                    placeholder="15"
                    value={data.timeout_minutes ?? ""}
                    onChange={(e) => updateNodeData("timeout_minutes", e.target.value === "" ? "" : Number(e.target.value))}
                    className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                  />
                </NodeField>
                <NodeField label="Retries on failure" description="0 – 3">
                  <Input
                    type="number"
                    min={0}
                    max={3}
                    placeholder="1"
                    value={data.retries ?? ""}
                    onChange={(e) => updateNodeData("retries", e.target.value === "" ? "" : Number(e.target.value))}
                    className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                  />
                </NodeField>
              </div>

              {method === "POST" && (
                <NodeField label="Request body (JSON)" description="Use {{dl_offset}} and {{dl_limit}} for server-side paging.">
                  <Textarea
                    placeholder={'{\n  "date": "{{selected_date_id}}",\n  "offset": {{dl_offset}}\n}'}
                    value={data.bodyJson || ""}
                    onChange={(e) => updateNodeData("bodyJson", e.target.value)}
                    className="min-h-[80px] resize-none font-mono text-[11px] bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                    spellCheck={false}
                  />
                </NodeField>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Query parameters</span>
                  <Button variant="ghost" size="sm" onClick={() => addKV("queryParams")} className="h-6 px-2 text-[10px] font-bold text-primary hover:text-primary bg-primary/10 hover:bg-primary/10">
                    <Plus size={12} className="mr-1" /> Add
                  </Button>
                </div>
                {paramsList.map((param: KV, index: number) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input placeholder="offset" value={param.key} onChange={(e) => updateKV("queryParams", index, "key", e.target.value)} className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)" />
                    <Input placeholder="{{dl_offset}}" value={param.value} onChange={(e) => updateKV("queryParams", index, "value", e.target.value)} className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)" />
                    <Button variant="ghost" size="icon" onClick={() => removeKV("queryParams", index)} className="h-8 w-8 shrink-0 text-gray-400 hover:text-red-500">
                      <Trash2 size={14} />
                    </Button>
                  </div>
                ))}
                {paramsList.length === 0 && <p className="text-[10px] italic text-gray-400">No query parameters added</p>}
              </div>

              <NodeField label="Message when nothing is available" description="Sent before the “no options” outlet is taken.">
                <Input
                  placeholder="No doctors are available for that day."
                  value={data.empty_message || ""}
                  onChange={(e) => updateNodeData("empty_message", e.target.value)}
                  className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                />
              </NodeField>

              <NodeField label="Message when your server fails" description="Sent before the “could not load” outlet is taken.">
                <Input
                  placeholder="We could not load the list. Please call the hospital."
                  value={data.error_message || ""}
                  onChange={(e) => updateNodeData("error_message", e.target.value)}
                  className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                />
              </NodeField>

              <NodeField label="Reply when the patient types instead of tapping" description="Optional. The list stays open.">
                <Input
                  placeholder="Please tap one of the options above."
                  value={data.invalid_message || ""}
                  onChange={(e) => updateNodeData("invalid_message", e.target.value)}
                  className="h-8 text-xs bg-gray-50 border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                />
              </NodeField>
            </div>
          )}
        </div>

        {/* ---------------- Outlets ---------------- */}
        <div className="space-y-2 border-t pt-3 dark:border-(--card-border-color)">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Where the flow goes next</span>
          {outlet("selected", "An option was chosen", "Carries the id from your server.", "bg-emerald-500!")}
          {outlet("empty", "No options available", "Your server returned an empty list.", "bg-amber-500!")}
          {outlet("error", "Could not load", "Timed out, unreachable, or an error response.", "bg-red-500!")}
          {outlet("timeout", "No reply in time", "The patient never picked anything.", "bg-gray-400!")}
        </div>
      </div>
    </BaseNode>
  );
}
