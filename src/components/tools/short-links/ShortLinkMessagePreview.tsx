"use client";

import { Send, User } from "lucide-react";
import React from "react";

interface ShortLinkMessagePreviewProps {
  dialCode: string;
  phoneNumber: string;
  message: string;
}

const ShortLinkMessagePreview: React.FC<ShortLinkMessagePreviewProps> = ({ dialCode, phoneNumber, message }) => {
  return (
    <div className="space-y-3">
      <p className="text-center text-xs font-bold text-slate-400 uppercase tracking-wider">Message Preview</p>
      <div className="rounded-2xl border border-slate-200 dark:border-(--card-border-color) overflow-hidden shadow-sm bg-white dark:bg-(--card-color)">
        <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 dark:bg-(--page-body-bg) border-b border-slate-100 dark:border-(--card-border-color)">
          <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center shrink-0">
            <User size={16} className="text-slate-500" />
          </div>
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {dialCode} {phoneNumber || ""}
          </span>
        </div>

        <div className="min-h-52 p-4 bg-[#e9dfd3] dark:bg-(--page-body-bg) flex flex-col justify-end">
          {message && (
            <div className="self-end max-w-[85%] rounded-xl rounded-tr-none bg-emerald-100 dark:bg-emerald-500/10 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap break-words shadow-sm">
              {message}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 dark:bg-(--page-body-bg) border-t border-slate-100 dark:border-(--card-border-color)">
          <div className="flex-1 h-9 rounded-full bg-white dark:bg-(--card-color) border border-slate-200 dark:border-(--card-border-color) px-4 flex items-center text-sm text-slate-400">Type a message</div>
          <div className="w-9 h-9 rounded-full bg-slate-800 dark:bg-slate-700 flex items-center justify-center shrink-0">
            <Send size={15} className="text-white" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShortLinkMessagePreview;
