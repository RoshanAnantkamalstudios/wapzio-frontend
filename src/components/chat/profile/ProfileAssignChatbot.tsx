"use client";

import { Button } from "@/src/elements/ui/button";
import { Label } from "@/src/elements/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import { useChatTheme } from "@/src/hooks/useChatTheme";
import { cn } from "@/src/lib/utils";
import { useAppSelector } from "@/src/redux/hooks";
import { ProfileAssignChatbotProps } from "@/src/types/components/chat";
import { Bot, Info, Loader2, PauseCircle, RotateCcw, X } from "lucide-react";
import { useTranslation } from "react-i18next";

const ProfileAssignChatbot = ({
  chatbots,
  selectedChatbotId,
  assignedChatbot,
  onAssign,
  onUnassign,
  isLoading,
  isUnassigning,
  chatbotPaused,
  pauseReason,
  onResume,
  isResuming,
}: ProfileAssignChatbotProps) => {
  const { t } = useTranslation();
  const { isCustom } = useChatTheme();
  const { userSetting } = useAppSelector((state) => state.setting);
  const userSettingData = userSetting?.data;

  const currentChatbot =
    assignedChatbot || chatbots.find((b) => b._id === selectedChatbotId);

  // A paused contact gets no AI reply at all and nothing else on this screen
  // says so, which is how one goes unnoticed for days. Name the reason: a limit
  // pause clears itself when the contact's 24h window rolls over, while a
  // handoff or a manual pause waits for a person to lift it.
  const pauseCopy: Record<string, string> = {
    limit: t("chatbot_paused_limit", {
      defaultValue:
        "This contact used up today's AI replies. The AI resumes on its own within 24 hours, or you can resume it now.",
    }),
    handoff: t("chatbot_paused_handoff", {
      defaultValue:
        "This chat was handed to a human, so the AI stopped replying. It stays off until you resume it.",
    }),
    manual: t("chatbot_paused_manual", {
      defaultValue: "The AI was paused for this contact. It stays off until you resume it.",
    }),
  };

  return (
    <div
      className="dark:border-none border-b border-gray-100 dark:bg-(--table-hover)! dark:border-(--card-border-color) p-5 space-y-4 mb-0"
      style={
        isCustom
          ? {
              backgroundColor:
                "color-mix(in srgb, var(--chat-theme-color), transparent 95%)",
            }
          : {}
      }
    >
      <div className="flex items-center justify-between gap-2 text-slate-900 dark:text-white font-semibold">
        <div className="flex items-center gap-2">
          <div
            className="p-1.5 rounded-lg"
            style={
              isCustom
                ? {
                    backgroundColor:
                      "color-mix(in srgb, var(--chat-theme-color), transparent 90%)",
                    color:
                      userSettingData?.theme_color == "null"
                        ? "var(--primary)"
                        : "var(--chat-theme-color)",
                  }
                : {}
            }
          >
            <Bot size={18} />
          </div>
          <span>{t("assign_chatbot", { defaultValue: "Assign Chatbot" })}</span>
        </div>
        <Button
          onClick={() => window.open("/response_resources", "_blank")}
          className="text-[10px]! font-bold! text-primary! bg-primary/5! px-2! py-1! rounded! hover:bg-primary/10! h-5.75! transition-colors shrink-0"
        >
          {t("add_bot", { defaultValue: "+ Add Bot" })}
        </Button>
      </div>

      <div className="space-y-1.5 relative">
        <Label className="text-[10px] font-medium text-slate-400 absolute -top-2 left-3 bg-white dark:bg-(--page-body-bg) px-1 z-10">
          {t("chatbots", { defaultValue: "Chatbots" })}
        </Label>
        <Select
          key={selectedChatbotId ?? "empty"}
          value={selectedChatbotId}
          onValueChange={onAssign}
          disabled={isLoading}
        >
          <SelectTrigger className="w-full h-11 py-7 bg-(--input-color) dark:bg-(--page-body-bg) dark:border-none border-gray-200 dark:hover:bg-(--page-body-bg) dark:border-(--card-border-color) rounded-lg focus:ring-0">
            <SelectValue placeholder={t("select_chatbot", { defaultValue: "Select Chatbot" })} />
          </SelectTrigger>
          <SelectContent className="rounded-lg border-gray-200 dark:bg-(--page-body-bg) dark:border-(--card-border-color)">
            {chatbots.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500 italic">
                {t("no_chatbots_found", { defaultValue: "No Chatbots found" })}
              </div>
            ) : (
              chatbots.map((chatbot) => (
                <SelectItem
                  key={chatbot._id}
                  value={chatbot._id}
                  className="cursor-pointer dark:hover:bg-(--table-hover)"
                >
                  <div className="flex flex-col items-start">
                    <span className="font-medium text-sm">{chatbot.name}</span>
                  </div>
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </div>

      {!selectedChatbotId && !chatbotPaused && (
        <div className="flex items-start gap-2.5 px-1">
          <Info size={13} className="mt-0.5 shrink-0 text-slate-400" />
          <span className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            {t("chatbot_fallback_note", {
              defaultValue:
                "Nothing attached here does not mean the AI is off. If this number has an AI chatbot set as its fallback reply, this contact already gets it whenever no flow or keyword trigger takes the message. Attach one here only to have the AI answer everything from this contact that a flow has not claimed, skipping your keyword triggers.",
            })}
          </span>
        </div>
      )}

      {chatbotPaused && (
        <div className="flex items-start gap-3 p-3 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-500/10 dark:border-amber-500/30">
          <PauseCircle size={16} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="flex flex-col gap-2 min-w-0">
            <span className="text-xs font-bold text-amber-800 dark:text-amber-300">
              {t("chatbot_paused_title", { defaultValue: "AI paused for this contact" })}
            </span>
            <span className="text-[11px] leading-relaxed text-amber-700 dark:text-amber-200/80">
              {pauseCopy[pauseReason ?? ""] ??
                t("chatbot_paused_unknown", {
                  defaultValue:
                    "The AI is not replying to this contact. Resume it to let the AI answer again.",
                })}
            </span>
            {onResume && (
              <Button
                onClick={onResume}
                disabled={isResuming}
                className="h-7 w-fit px-3 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-600 text-white hover:bg-amber-700"
              >
                {isResuming ? (
                  <Loader2 className="animate-spin h-3 w-3 mr-1" />
                ) : (
                  <RotateCcw size={12} className="mr-1" />
                )}
                {t("resume_ai", { defaultValue: "Resume AI" })}
              </Button>
            )}
          </div>
        </div>
      )}

      {selectedChatbotId && currentChatbot && (
        <div className="pt-2">
          <div
            className={cn(
              "group flex items-center justify-between p-3 rounded-lg border transition-all duration-200",
              "bg-slate-50 dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)",
              "hover:shadow-md hover:border-primary/20",
            )}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white dark:bg-(--dark-body) rounded-lg shadow-sm border border-slate-100 dark:border-(--card-border-color)">
                <Bot size={16} className="text-primary" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm text-slate-400 dark:text-slate-200 font-medium break-all whitespace-normal line-clamp-1">
                  {t("assigned_chatbot", { defaultValue: "Assigned Chatbot" })}
                </span>
                <span className="text-sm font-bold text-slate-700 dark:text-gray-200 break-all whitespace-normal line-clamp-1">
                  {currentChatbot.name}
                </span>
                <span className="text-[10px] leading-relaxed text-amber-700 dark:text-amber-400/90 mt-0.5">
                  {t("assigned_chatbot_bypass", {
                    defaultValue:
                      "Answers every message from this contact that a running flow has not claimed. Keyword triggers are skipped.",
                  })}
                </span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onUnassign}
              disabled={isUnassigning}
              className="h-8 w-8 rounded-full text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
            >
              {isUnassigning ? (
                <Loader2 className="animate-spin h-3 w-3" />
              ) : (
                <X size={16} />
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileAssignChatbot;
