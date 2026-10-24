"use client";

/**
 * Reply suggestions where the agent is already looking.
 *
 * The suggestions themselves were not missing — SuggestReplyModal has had them
 * for months. What was missing was anyone using them: the bot icon sits in a
 * row of nine composer buttons, and reaching a suggestion took opening a
 * dialog, choosing a tone, pressing Suggest, waiting, then copying the text
 * back. An agent with forty open chats does that once.
 *
 * This is the same endpoint with the ceremony removed: one tap on a bar that is
 * already above the composer, and the reply lands in the box as editable text.
 * It is deliberately not automatic — every call spends the tenant's own AI
 * credit, so nothing is requested until an agent asks for it. The dialog stays
 * for the case this strip does not cover, picking a different tone.
 */

import { Button } from "@/src/elements/ui/button";
import { useSuggestReplyMutation } from "@/src/redux/api/chatApi";
import type { SuggestReplyMessage } from "@/src/types/components/chat";
import { AnimatePresence, motion } from "framer-motion";
import { RefreshCw, Settings2, Sparkles, X } from "lucide-react";
import React, { useState } from "react";

interface InlineReplySuggestionsProps {
  /** The last few text messages of this chat, newest last. */
  lastMessages: SuggestReplyMessage[] | null;
  /** Puts the chosen text in the composer for the agent to edit. */
  onUse: (text: string) => void;
  /** Opens the full dialog, which can also change the tone. */
  onOpenFull: () => void;
}

// The caller passes key={contactId}, so switching chats remounts this and a
// suggestion written for the previous conversation can never survive the move.
const InlineReplySuggestions: React.FC<InlineReplySuggestionsProps> = ({
  lastMessages,
  onUse,
  onOpenFull,
}) => {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState<string>("");
  const [dismissed, setDismissed] = useState(false);

  const [suggestReply, { isLoading }] = useSuggestReplyMutation();

  const lastRole = lastMessages?.length
    ? lastMessages[lastMessages.length - 1].role
    : null;

  // Nothing to answer: either no text in this chat, or the agent already replied.
  if (lastRole !== "customer" || dismissed) return null;

  const handleSuggest = async () => {
    setError("");
    try {
      const response = await suggestReply({
        conversation: lastMessages,
        tone: "professional",
      }).unwrap();

      const replies = response?.data?.suggestedReplies;
      if (response?.success && Array.isArray(replies) && replies.length) {
        setSuggestions(replies);
      } else {
        setError("No suggestion came back. Try again.");
      }
    } catch (err) {
      // The common case is a tenant with no AI key, and the backend already
      // says so in words ("Please select model and add API key in settings").
      const message =
        (err as { data?: { message?: string } })?.data?.message ||
        "Could not reach the AI model.";
      setError(message);
    }
  };

  const handlePick = (text: string) => {
    onUse(text);
    setSuggestions([]);
    setDismissed(true);
  };

  return (
    <div className="px-2 pb-1">
      <AnimatePresence mode="wait" initial={false}>
        {suggestions.length === 0 ? (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 flex-wrap"
          >
            <Button
              onClick={handleSuggest}
              disabled={isLoading}
              className="h-7 px-2.5 text-xs font-semibold text-primary bg-[var(--primary-opacity-20)] hover:bg-[var(--primary-opacity-20)] dark:bg-(--table-hover) dark:hover:bg-(--table-hover) rounded-full gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Sparkles size={13} className={isLoading ? "animate-pulse" : ""} />
              {isLoading ? "Writing three replies…" : "Suggest a reply"}
            </Button>
            {error ? (
              <span className="text-[11px] font-medium text-rose-500 [overflow-wrap:anywhere]">
                {error}
              </span>
            ) : null}
          </motion.div>
        ) : (
          <motion.div
            key="suggestions"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-start gap-1.5 flex-wrap"
          >
            {suggestions.map((text, index) => (
              <Button
                key={index}
                onClick={() => handlePick(text)}
                title={text}
                className="h-auto max-w-full text-start whitespace-normal py-1.5 px-3 text-xs font-medium text-slate-600 dark:text-gray-300 bg-gray-100 hover:bg-gray-200 dark:bg-(--page-body-bg) dark:hover:bg-(--table-hover) border border-slate-200 dark:border-(--card-border-color) rounded-2xl cursor-pointer [overflow-wrap:anywhere]"
              >
                {/* Long enough to judge, short enough to stay one line of chips. */}
                {text.length > 90 ? `${text.slice(0, 90).trimEnd()}…` : text}
              </Button>
            ))}
            <Button
              onClick={handleSuggest}
              disabled={isLoading}
              title="Three more"
              className="h-7 w-7 p-0 text-slate-400 hover:text-primary bg-transparent hover:bg-transparent cursor-pointer disabled:opacity-60"
            >
              <RefreshCw size={13} className={isLoading ? "animate-spin" : ""} />
            </Button>
            <Button
              onClick={onOpenFull}
              title="Change the tone"
              className="h-7 w-7 p-0 text-slate-400 hover:text-primary bg-transparent hover:bg-transparent cursor-pointer"
            >
              <Settings2 size={13} />
            </Button>
            <Button
              onClick={() => setDismissed(true)}
              title="Hide"
              className="h-7 w-7 p-0 text-slate-400 hover:text-rose-500 bg-transparent hover:bg-transparent cursor-pointer"
            >
              <X size={13} />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default InlineReplySuggestions;
