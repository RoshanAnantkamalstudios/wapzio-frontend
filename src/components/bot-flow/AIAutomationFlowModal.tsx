"use client";

import React, { useState } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/src/elements/ui/alert-dialog";
import { Button } from "@/src/elements/ui/button";
import {
  X,
  Sparkles,
  Loader2,
  Calendar,
  HelpCircle,
  KeyRound,
  MessageSquare,
  ShoppingCart,
  Star,
  Tag,
  Truck,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/src/constants/route";
import { useAiReady } from "@/src/hooks/useAiReady";
import { BOT_FLOW_PRESETS, BotFlowPreset } from "@/src/data/botFlowPresets";
import { useLazyGetFlowSuggestionQuery, useSuggestAutomationFlowMutation } from "@/src/redux/api/automationApi";
import { toast } from "sonner";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { Textarea } from "@/src/elements/ui/textarea";
import { LANGUAGES } from "@/src/data/Languages";
import { AIAutomationFlowModalProps } from "@/src/types/botFlow";



const PRESET_ICONS: Record<BotFlowPreset["icon"], React.ReactNode> = {
  cart: <ShoppingCart size={16} />,
  message: <MessageSquare size={16} />,
  calendar: <Calendar size={16} />,
  truck: <Truck size={16} />,
  star: <Star size={16} />,
  users: <Users size={16} />,
  help: <HelpCircle size={16} />,
  tag: <Tag size={16} />,
};

export default function AIAutomationFlowModal({
  isOpen,
  onClose,
  platform,
  onApplyAI,
}: AIAutomationFlowModalProps) {
  const router = useRouter();
  const [suggestFlow, { isLoading: isStarting }] = useSuggestAutomationFlowMutation();
  const [fetchSuggestion] = useLazyGetFlowSuggestionQuery();
  const [isPolling, setIsPolling] = useState(false);
  const isLoading = isStarting || isPolling;

  // Generation runs on the account's own AI model and key. Said here, before
  // the client fills in eight fields and then gets a 400 — and said as a
  // notice, not a block: the builder itself is unaffected and the flow can be
  // drawn by hand exactly as before.
  const { ready: aiReady, hasModel, isLoading: isCheckingAi } = useAiReady();

  /** Which preset filled the brief, so the card can show as picked. */
  const [presetId, setPresetId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    businessName: "",
    industry: "",
    language: "English",
    occasion: "",
    purpose: "",
    action: "",
    tone: "Professional",
    additionalDetails: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  /**
   * Fills the brief from a preset. Everything it writes is an ordinary field the
   * client can edit or clear; the business name is left alone because it is the
   * one thing a preset cannot know. Picking the same preset again clears it.
   */
  const applyPreset = (preset: BotFlowPreset) => {
    if (presetId === preset.id) {
      setPresetId(null);
      return;
    }
    setPresetId(preset.id);
    setFormData((prev) => ({
      ...prev,
      industry: preset.brief.industry,
      purpose: preset.brief.purpose,
      action: preset.brief.action,
      occasion: preset.brief.occasion || "",
      tone: preset.brief.tone || prev.tone,
      additionalDetails: preset.brief.additionalDetails || "",
    }));
  };

  /**
   * Waits for a run started on the server. Generating a flow takes minutes, and
   * a single request cannot: Cloudflare closes it at 100 seconds, which is the
   * 504 this used to hand back. The work is polled for instead.
   */
  const waitForSuggestion = async (jobId: string) => {
    const startedAt = Date.now();
    const timeoutMs = 6 * 60 * 1000;

    while (Date.now() - startedAt < timeoutMs) {
      await new Promise((resolve) => setTimeout(resolve, 2500));

      const result = await fetchSuggestion(jobId).unwrap();
      if (result?.status === "pending") continue;
      if (result?.status === "error") throw new Error(result.message || "Failed to generate AI flow.");
      return result;
    }

    throw new Error("The AI is taking longer than expected. Try again with a shorter description.");
  };

  const handleGenerate = async () => {
    if (!formData.businessName || !formData.industry || !formData.purpose || !formData.action) {
      toast.error("Please fill in all required fields.");
      return;
    }

    try {
      const payload = { ...formData, platform };
      const started = await suggestFlow(payload).unwrap();

      // A finished flow in the reply means an older backend answered; a job id
      // means the run is on its way and has to be waited for.
      let response = started;
      if (started?.job_id) {
        setIsPolling(true);
        response = await waitForSuggestion(started.job_id);
      }

      if (response.success && response.data && response.data.length > 0) {
        let flowPayload = JSON.parse(JSON.stringify(response.data[0]));

        if (flowPayload.raw_response) {
          try {
            flowPayload = JSON.parse(flowPayload.raw_response);
          } catch (e) {
            toast.error("AI response was malformed. Please try again with simpler instructions.");
            return;
          }
        }

        onApplyAI(flowPayload);
        toast.success("AI generated the flow successfully!");
        onClose();
      } else {
        toast.error("Failed to generate flow. No data returned.");
      }
    } catch (err: any) {
      toast.error(err?.data?.message || err?.message || "Failed to generate AI flow.");
      console.error(err);
    } finally {
      setIsPolling(false);
    }
  };

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent className="sm:max-w-xl! max-w-[calc(100%-2rem)]! bg-white dark:bg-(--card-color) rounded-lg shadow-2xl p-0! gap-0! overflow-auto no-scrollbar max-h-[90vh] border-none">
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--card-color)">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400">
              <Sparkles size={18} />
            </div>
            <div>
              <AlertDialogTitle className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                Build with AI
              </AlertDialogTitle>
              <AlertDialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                Describe your requirements and let AI build the flow for you.
              </AlertDialogDescription>
            </div>
          </div>
          <Button
            onClick={onClose}
            disabled={isLoading}
            className="p-1.5 text-slate-400 hover:bg-slate-100 bg-[unset] dark:hover:bg-(--table-hover) rounded-lg transition-colors"
          >
            <X size={20} />
          </Button>
        </div>

        <div className="sm:p-5 p-4 max-h-[65vh] overflow-y-auto space-y-4 no-scrollbar">
          {/* Needs the account's own AI key. A notice, not a gate — the builder
              behind this modal works the same with or without one. */}
          {!aiReady && !isCheckingAi && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-3 flex items-start gap-2.5">
              <KeyRound size={16} className="text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
                  {hasModel ? "Add your AI key to generate" : "Choose an AI model to generate"}
                </p>
                <p className="text-[11px] text-amber-700 dark:text-amber-200/80 font-medium">
                  Build with AI runs on your own AI account. You can still draw the flow by hand —
                  close this and use the canvas as usual.
                </p>
                <Button
                  onClick={() => router.push(ROUTES.AIConfig)}
                  variant="outline"
                  className="h-8 mt-1 text-xs font-bold border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-500/15"
                >
                  Open AI settings
                </Button>
              </div>
            </div>
          )}

          {/* A worked example instead of a blank "Action / Workflow" box, which
              is where people stop. Optional: every field stays typeable. */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Start from a common flow{" "}
              <span className="font-medium text-slate-400">(optional)</span>
            </Label>
            <div className="grid sm:grid-cols-2 grid-cols-1 gap-2">
              {BOT_FLOW_PRESETS.map((preset) => {
                const picked = presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    disabled={isLoading}
                    className={`text-left rounded-lg border p-3 transition-all disabled:opacity-50 ${
                      picked
                        ? "border-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 dark:border-indigo-500/50"
                        : "border-gray-200 dark:border-(--card-border-color) hover:border-indigo-300 hover:bg-slate-50 dark:hover:bg-(--table-hover)"
                    }`}
                  >
                    <span className="flex items-start gap-2.5">
                      <span
                        className={`shrink-0 mt-0.5 ${
                          picked ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400"
                        }`}
                      >
                        {PRESET_ICONS[preset.icon]}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-bold text-slate-800 dark:text-white">
                          {preset.label}
                        </span>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-snug">
                          {preset.summary}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            {presetId && (
              <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold">
                Filled in below. Change anything you like, add your business name, then Generate.
              </p>
            )}
          </div>

          <div className="h-px bg-gray-100 dark:bg-(--card-border-color)" />

          <div className="grid sm:grid-cols-2 grid-cols-1 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Business Name *</Label>
              <Input
                name="businessName"
                value={formData.businessName}
                onChange={handleChange}
                placeholder="e.g. TechHaven"
                className="text-sm border-gray-200 dark:border-slate-800"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Industry *</Label>
              <Input
                name="industry"
                value={formData.industry}
                onChange={handleChange}
                placeholder="e.g. E-commerce"
                className="text-sm border-gray-200 dark:border-slate-800"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 grid-cols-1 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Language *</Label>
              <Select value={formData.language} onValueChange={(val) => handleSelectChange("language", val)}>
                <SelectTrigger className="border-gray-200 dark:border-(--card-border-color) text-sm">
                  <SelectValue placeholder="Select Language" />
                </SelectTrigger>
                <SelectContent className="dark:bg-(--card-color)">
                  {LANGUAGES.map((lang) => (
                    <SelectItem className="dark:hover:bg-(--table-hover)" key={lang.code} value={lang.name}>
                      <span className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.name}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Tone *</Label>
              <Select value={formData.tone} onValueChange={(val) => handleSelectChange("tone", val)}>
                <SelectTrigger className="border-gray-200 dark:border-(--card-border-color) text-sm">
                  <SelectValue placeholder="Select Tone" />
                </SelectTrigger>
                <SelectContent className="dark:bg-(--card-color)">
                  <SelectItem className="dark:hover:bg-(--table-hover)" value="Professional">Professional</SelectItem>
                  <SelectItem className="dark:hover:bg-(--table-hover)" value="Friendly">Friendly</SelectItem>
                  <SelectItem className="dark:hover:bg-(--table-hover)" value="Urgent">Urgent</SelectItem>
                  <SelectItem className="dark:hover:bg-(--table-hover)" value="Humorous">Humorous</SelectItem>
                  <SelectItem className="dark:hover:bg-(--table-hover)" value="Empathetic">Empathetic</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Purpose *</Label>
            <Input
              name="purpose"
              value={formData.purpose}
              onChange={handleChange}
              placeholder="e.g. To recover abandoned carts"
              className="text-sm border-gray-200 dark:border-slate-800"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Action / Workflow *</Label>
            <Textarea
              name="action"
              value={formData.action}
              onChange={handleChange}
              placeholder="e.g. Send a 10% discount message, wait 24h, then check if they bought. If not, enroll in sequence."
              className="text-sm border-gray-200 dark:border-slate-800 resize-none h-20"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Occasion (Optional)</Label>
            <Input
              name="occasion"
              value={formData.occasion}
              onChange={handleChange}
              placeholder="e.g. Black Friday Sale"
              className="text-sm border-gray-200 dark:border-slate-800"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Additional Details (Optional)</Label>
            <Textarea
              name="additionalDetails"
              value={formData.additionalDetails}
              onChange={handleChange}
              placeholder="Any specific tags, agents, or conditions you want the AI to include..."
              className="text-sm border-gray-200 dark:border-slate-800 resize-none h-16"
            />
          </div>
        </div>

        <div className="p-4 border-t border-gray-100 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--card-color) flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={isLoading} className="text-sm dark:bg-(--page-body-bg) h-9">
            Cancel
          </Button>
          <Button
            onClick={handleGenerate}
            disabled={isLoading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-md text-sm h-9 px-6 gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                {isPolling ? "Building your flow..." : "Generating..."}
              </>
            ) : (
              <>
                <Sparkles size={14} />
                Generate Flow
              </>
            )}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
