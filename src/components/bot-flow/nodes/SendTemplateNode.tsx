/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import { Input } from "@/src/elements/ui/input";
import { Button } from "@/src/elements/ui/button";
import { useGetTemplatesQuery } from "@/src/redux/api/templateApi";
import { useCreateAttachmentMutation } from "@/src/redux/api/mediaApi";
import { useAppSelector } from "@/src/redux/hooks";
import { getResolvedImageUrl } from "@/src/utils/image";
import { cn } from "@/src/lib/utils";
import { Handle, Position, useReactFlow, useUpdateNodeInternals } from "@xyflow/react";
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  LayoutTemplate,
  Phone,
  Upload,
  Video,
  X,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { BaseNode } from "./BaseNode";
import { NodeField } from "./NodeField";

/** Template bodies are stored as light HTML; the bubble shows them as WhatsApp would. */
const toPlainBody = (body: string) =>
  (body || "")
    .replace(/&nbsp;/g, " ")
    .replace(/<p>/g, "")
    .replace(/<\/p>/g, "\n")
    .replace(/<br\s*\/?>/g, "\n")
    .replace(/<[^>]*>?/gm, "")
    .trim();

const isQuickReply = (btn: any) => btn?.type === "quick_reply";

const ACCEPT_BY_MEDIA: Record<string, string> = {
  image: "image/*",
  video: "video/*",
  document: ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv",
};

export function SendTemplateNode({ data, id }: any) {
  const { setNodes, setEdges } = useReactFlow();
  const updateNodeInternals = useUpdateNodeInternals();
  const [createAttachment] = useCreateAttachmentMutation();
  const [touched, setTouched] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const waba_id = selectedWorkspace?.waba_id;

  const { data: templatesData, isLoading } = useGetTemplatesQuery(
    {
      waba_id: waba_id || "",
      status: "approved",
      ...(data.platform && data.platform !== "all" ? { platform: data.platform } : {})
    },
    { skip: !waba_id },
  );

  const errors: string[] = [];
  if (touched || data.forceValidation) {
    if (!data.template_id) errors.push("Selection of a template is required.");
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

  const templates = templatesData?.data || [];
  const filteredTemplates = templates.filter((t: any) => {
    const nodePlatform = data.platform;
    if (!nodePlatform || nodePlatform === "all") return true;
    if (nodePlatform === "whatsapp") {
      return !t.platform || t.platform === "whatsapp";
    }
    return t.platform === nodePlatform;
  });

  const selectedTemplate = templatesData?.data?.find(
    (t: any) => t._id === data.template_id,
  );

  const templateButtons: any[] = selectedTemplate?.buttons || [];
  const quickReplyCount = templateButtons.filter(isQuickReply).length;
  // With quick replies the node branches per button (plus "Else exit"); a
  // template without them keeps the ordinary single output.
  const hasRoutes = quickReplyCount > 0;

  const header = selectedTemplate?.header;
  const headerFormat = header?.format || "none";
  const headerMediaType = header?.media_type || "image";
  const headerMediaUrl = data.header_media_url || header?.media_url || "";

  // Handles are added and removed as templates change; React Flow only
  // re-measures them when told to.
  useEffect(() => {
    updateNodeInternals(id);
  }, [id, data.template_id, quickReplyCount, headerFormat, headerMediaUrl, updateNodeInternals]);

  const handleTemplateChange = (value: string) => {
    const template = templatesData?.data?.find((t: any) => t._id === value);
    if (!template) return;
    if (!touched) setTouched(true);

    const nextHasRoutes = (template.buttons || []).some(isQuickReply);

    setNodes((nds) =>
      nds.map((node) =>
        node.id === id
          ? {
            ...node,
            data: {
              ...node.data,
              template_id: value,
              template_name: template.template_name,
              language_code: template.language,
              // Variables and uploaded header media belong to the previous template.
              body_variables: {},
              header_media_url: "",
            },
          }
          : node,
      ),
    );

    // Button outlets are per template, so their connections cannot carry over.
    // The single output goes away too once the node branches per button.
    setEdges((eds) =>
      eds.filter((e) => {
        if (e.source !== id) return true;
        if (e.sourceHandle?.startsWith("src-btn-")) return false;
        if (nextHasRoutes && (!e.sourceHandle || e.sourceHandle === "src")) return false;
        return true;
      }),
    );
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("attachments", file);
      const result = await createAttachment(formData).unwrap();
      const serverUrl = result?.data?.[0]?.fileUrl || result?.[0]?.fileUrl;
      if (serverUrl) {
        updateNodeData("header_media_url", serverUrl);
        toast.success("Header media uploaded");
      } else {
        toast.error("Upload did not return a file URL");
      }
    } catch {
      toast.error("Failed to upload header media");
    } finally {
      setUploading(false);
    }
  };

  const bodyVars: any[] = (() => {
    const structured = selectedTemplate?.body_variables || selectedTemplate?.variables || [];
    if (structured.length) return structured;
    // Fallback: parse {{n}} out of the body when no structured variables exist.
    const matches = Array.from(
      (selectedTemplate?.message_body || "").matchAll(/{{(\d+)}}/g),
    ) as RegExpMatchArray[];
    if (!matches.length) return [];
    const indices = Array.from(new Set(matches.map((m) => m[1]))).sort(
      (a, b) => Number(a) - Number(b),
    );
    return indices.map((idx) => ({ key: idx }));
  })();

  const previewBody = (() => {
    let text = toPlainBody(selectedTemplate?.message_body || "");
    bodyVars.forEach((v: any, index: number) => {
      const key = v.key || (index + 1).toString();
      const value = data.body_variables?.[key];
      if (value && String(value).trim()) {
        const escaped = key.toString().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        text = text.replace(new RegExp(`\\{\\{${escaped}\\}\\}`, "g"), value);
      }
    });
    return text;
  })();

  const renderHeaderMedia = () => {
    if (headerFormat !== "media") return null;
    const resolvedUrl = headerMediaUrl ? getResolvedImageUrl(headerMediaUrl) : "";
    const mediaLabel =
      headerMediaType === "video" ? "video" : headerMediaType === "document" ? "document" : "image";

    return (
      <div className="relative rounded-md overflow-hidden bg-white/60 dark:bg-black/20 border border-lime-200/80 dark:border-lime-900/40">
        <Input
          unstyled
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept={ACCEPT_BY_MEDIA[headerMediaType] || "*/*"}
          onChange={handleFileChange}
        />
        {resolvedUrl ? (
          <div className="relative w-full aspect-video flex items-center justify-center overflow-hidden bg-white dark:bg-black/30">
            {headerMediaType === "image" ? (
              <Image
                src={resolvedUrl}
                alt="Header"
                className="h-full w-full object-cover"
                width={240}
                height={135}
                unoptimized
              />
            ) : (
              <div className="flex flex-col items-center gap-1 text-gray-500 dark:text-gray-400">
                {headerMediaType === "video" ? <Video size={22} /> : <FileText size={22} />}
                <span className="text-[10px] truncate max-w-[200px]">
                  {headerMediaUrl.split("/").pop()?.split("?")[0]}
                </span>
              </div>
            )}
            <div className="absolute top-1 right-1 flex gap-1">
              <Button
                size="icon"
                variant="secondary"
                className="h-6 w-6 shadow-sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                title={`Replace ${mediaLabel}`}
              >
                <Upload size={11} />
              </Button>
              {data.header_media_url && (
                <Button
                  size="icon"
                  variant="destructive"
                  className="h-6 w-6 shadow-sm"
                  onClick={() => updateNodeData("header_media_url", "")}
                  title="Remove uploaded media"
                >
                  <X size={11} />
                </Button>
              )}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="w-full py-5 flex flex-col items-center justify-center gap-1.5 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-white/80 dark:hover:bg-black/30 transition-colors"
          >
            <Upload size={18} className={uploading ? "animate-pulse" : ""} />
            <span className="text-[11px]">
              {uploading ? "Uploading..." : `Click to upload ${headerMediaType === "image" ? "an" : "a"} ${mediaLabel}`}
            </span>
          </button>
        )}
      </div>
    );
  };

  const renderButtonRow = (btn: any, index: number) => {
    const quick = isQuickReply(btn);
    const icon = quick ? (
      <Check size={13} className="text-gray-700 dark:text-gray-200 shrink-0" />
    ) : btn.type === "phone_call" ? (
      <Phone size={12} className="text-gray-400 shrink-0" />
    ) : btn.type === "copy_code" ? (
      <Copy size={12} className="text-gray-400 shrink-0" />
    ) : (
      <ExternalLink size={12} className="text-gray-400 shrink-0" />
    );

    return (
      <div
        key={index}
        className={cn(
          "relative flex items-center gap-2 rounded-md border px-3 py-2 text-[12px]",
          quick
            ? "bg-white dark:bg-(--card-color) border-gray-200 dark:border-(--card-border-color) text-gray-800 dark:text-gray-100"
            : "bg-white/60 dark:bg-black/20 border-gray-200/70 dark:border-(--card-border-color) text-gray-500 dark:text-gray-400",
        )}
        title={quick ? "Connect the next step for this button" : "This button does not send a reply, so it cannot branch"}
      >
        {icon}
        <span className="flex-1 min-w-0 break-words leading-snug">
          {btn.type === "copy_code" ? "Copy code" : btn.text || `Button ${index + 1}`}
        </span>
        {quick ? (
          <Handle
            type="source"
            id={`src-btn-${index}`}
            position={Position.Right}
            className="w-3! h-3! bg-green-500! border-2! border-white! dark:border-(--card-border-color)! shadow-sm z-50"
          />
        ) : (
          <span className="text-[9px] uppercase tracking-wide text-gray-400">
            {btn.type === "phone_call" ? "Call" : btn.type === "copy_code" ? "Code" : "URL"}
          </span>
        )}
      </div>
    );
  };

  return (
    <BaseNode
      id={id}
      title="Send Template"
      icon={<LayoutTemplate size={18} />}
      iconBgColor="bg-sky-400"
      iconColor="text-white"
      borderColor="border-sky-200"
      handleColor="bg-green-500!"
      errors={errors}
      showOutHandle={!hasRoutes}
    >
      <NodeField label="Step Name" description="Identify this step in your flow report.">
        <Input
          placeholder="e.g. Send Appointment Reminder"
          value={data.name || ""}
          onChange={(e) => updateNodeData("name", e.target.value)}
          className="text-sm bg-gray-50 border-gray-200 focus:bg-bg-gray-50 dark:focus:bg-(--page-body-bg) dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
        />
      </NodeField>
      <NodeField
        label="Template"
        required
        error={
          (touched || data.forceValidation) && !data.template_id
            ? "Template is required."
            : ""
        }
      >
        <Select
          value={data.template_id || ""}
          onValueChange={handleTemplateChange}
          disabled={isLoading || !waba_id}
        >
          <SelectTrigger className=" text-sm bg-gray-50 border-gray-200 focus:bg-bg-gray-50 dark:focus:bg-(--page-body-bg) dark:bg-(--page-body-bg) dark:border-(--card-border-color)">
            <SelectValue
              placeholder={
                isLoading ? "Loading templates..." : "Choose a template"
              }
            />
          </SelectTrigger>
          <SelectContent className="dark:bg-(--card-color) max-w-[450px]">
            {filteredTemplates.map((template: any) => (
              <SelectItem
                key={template._id}
                value={template._id}
                className="dark:hover:bg-(--table-hover) break-all whitespace-normal line-clamp-2"
              >
                {template.template_name} ({template.language})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </NodeField>

      {selectedTemplate && bodyVars.length > 0 && (
        <div className="space-y-3 pt-2 border-t dark:border-(--card-border-color)">
          <div className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Template Variables
          </div>
          {bodyVars.map((v: any, index: number) => {
            const varKey = v.key || (index + 1).toString();
            return (
              <NodeField
                key={varKey}
                label={`Variable {{${varKey}}}`}
                description={v.example ? `Example: ${v.example}` : ""}
              >
                <Input
                  placeholder="e.g. {{variable_name}} or fixed text"
                  value={data.body_variables?.[varKey] || ""}
                  onChange={(e: any) => {
                    const currentVars = { ...(data.body_variables || {}) };
                    currentVars[varKey] = e.target.value;
                    updateNodeData("body_variables", currentVars);
                  }}
                  className="text-sm bg-gray-50 border-gray-200 focus:bg-gray-50 dark:focus:bg-(--page-body-bg) dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
                />
              </NodeField>
            );
          })}
        </div>
      )}

      {selectedTemplate && (
        <div className="space-y-2">
          {/* The template as the contact will see it */}
          <div className="rounded-lg bg-[#e6f9d5] dark:bg-emerald-950/40 border border-lime-200 dark:border-emerald-900/50 p-2.5 space-y-2">
            {renderHeaderMedia()}

            {headerFormat === "text" && header?.text && (
              <div className="text-[12px] font-bold text-gray-900 dark:text-gray-100 break-words">
                {header.text}
              </div>
            )}

            <div className="text-[12px] leading-relaxed text-gray-800 dark:text-gray-100 whitespace-pre-wrap break-words">
              {previewBody || <span className="italic text-gray-400">No body text</span>}
            </div>

            {selectedTemplate.footer_text && (
              <div className="text-[10px] text-gray-500 dark:text-gray-400 break-words">
                {selectedTemplate.footer_text}
              </div>
            )}

            {templateButtons.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {templateButtons.map((btn: any, index: number) => renderButtonRow(btn, index))}
              </div>
            )}

            {hasRoutes && (
              <div className="relative rounded-md border border-dashed border-lime-300 dark:border-emerald-800 bg-white/40 dark:bg-black/10 px-3 py-1.5 mt-1 text-right">
                <div className="text-[11px] font-medium text-gray-600 dark:text-gray-300">Else exit</div>
                <div className="text-[9px] text-gray-400 dark:text-gray-500 leading-tight">
                  Triggered when user reply is not a known option
                </div>
                <Handle
                  type="source"
                  id="fallback"
                  position={Position.Right}
                  className="w-3! h-3! bg-gray-400! border-2! border-white! dark:border-(--card-border-color)! shadow-sm z-50"
                />
              </div>
            )}
          </div>

          <div className="text-[10px] text-gray-500 dark:text-gray-400 italic">
            Type: {selectedTemplate.template_type} | Category:{" "}
            {selectedTemplate.category}
          </div>
        </div>
      )}
    </BaseNode>
  );
}
