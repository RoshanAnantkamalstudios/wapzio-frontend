"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Switch } from "@/src/elements/ui/switch";
import { ChatbotCardProps } from "@/src/types/replyMaterial";
import { Bot, Brain, Edit2, Trash2 } from "lucide-react";
import Can from "../shared/Can";

const ChatbotCard: React.FC<ChatbotCardProps> = ({ chatbot, onEdit, onDelete, onTrain, onToggleStatus, isToggling }) => {
  const modelName = typeof chatbot.ai_model === "object" ? chatbot?.ai_model?.display_name : chatbot?.ai_model;
  const isActive = chatbot.status === "active";

  return (
    <div className="group relative bg-white dark:bg-(--card-color) rounded-lg border border-slate-100 dark:border-(--card-border-color) p-5 shadow-sm hover:shadow-md transition-all flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="w-12 h-12 rounded-lg bg-primary/5 dark:bg-primary/10 flex items-center justify-center text-primary shrink-0 border border-primary/10">
          <Bot size={24} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-slate-900 dark:text-white truncate uppercase tracking-tight text-sm">{chatbot.name}</h3>
          <p className="text-[11px] text-slate-400 font-medium truncate mt-0.5">{modelName}</p>
        </div>

        {/*
          Switching a chatbot off is the only way to silence it without deleting
          it or unassigning it from every contact one by one: no reply of any
          kind is sent for a chatbot that is not active, whether it is attached
          to a contact, picked by a keyword trigger, or set as the fallback.
          Read-only for anyone without update rights, who still sees the state.
        */}
        <Can
          permission="update.chatbots"
          fallback={
            <Badge variant={isActive ? "outline" : "secondary"} className={isActive ? "bg-light-primary dark:bg-primary/20 dark:border-(--card-border-color) text-primary border-[var(--primary-opacity-20)]" : ""}>
              {isActive ? "Active" : "Inactive"}
            </Badge>
          }
        >
          <div className="flex items-center gap-2 shrink-0">
            <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? "text-primary" : "text-slate-400"}`}>
              {isActive ? "Active" : "Off"}
            </span>
            <Switch
              checked={isActive}
              onCheckedChange={(next) => onToggleStatus(chatbot, next)}
              disabled={isToggling}
              aria-label={isActive ? "Turn this chatbot off" : "Turn this chatbot on"}
              title={isActive ? "Turn off — this chatbot stops replying" : "Turn on — this chatbot starts replying again"}
              className="cursor-pointer"
            />
          </div>
        </Can>
      </div>

      <div className="flex-1">
        <p className="text-xs text-slate-500 dark:text-gray-400 line-clamp-2 leading-relaxed break-all">{chatbot.business_description || "No business description provided."}</p>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-slate-50 dark:border-(--card-border-color)">
        <Can permission="update.chatbots">
          <Button onClick={() => onTrain(chatbot)} className="flex-1 h-9 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white border-none shadow-none font-bold text-[11px] uppercase tracking-wider transition-all">
            <Brain size={14} className="mr-1.5" />
            Train AI
          </Button>
        </Can>
        <div className="flex items-center gap-1 transition-opacity">
          <Can permission="update.chatbots">
            <Button size="icon" variant="ghost" onClick={() => onEdit(chatbot)} className="h-9 w-9 rounded-lg hover:bg-slate-100 dark:hover:bg-(--table-hover)">
              <Edit2 size={14} className="text-slate-400" />
            </Button>
          </Can>
          <Can permission="delete.chatbots">
            <Button size="icon" variant="ghost" onClick={() => onDelete(chatbot._id)} className="h-9 w-9 rounded-lg hover:bg-rose-50 dark:hover:bg-red-900/20">
              <Trash2 size={14} className="text-rose-400" />
            </Button>
          </Can>
        </div>
      </div>
    </div>
  );
};

export default ChatbotCard;
