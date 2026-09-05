"use client";

import { Button } from "@/src/elements/ui/button";
import { Checkbox } from "@/src/elements/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { useAcceptDocumentMutation, useGetPublicDocumentQuery } from "@/src/redux/api/privacyApi";
import { AlertCircle, Loader2, ShieldAlert } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

/**
 * A blocking acknowledgement of a published legal document.
 *
 * One mechanism, used wherever the platform must put a document in front of
 * someone before letting them proceed: fetch the current published text, block
 * the action behind a checkbox, write the acceptance to the hash-chained
 * legal_acceptances ledger, then run the action.
 *
 * The write is awaited BEFORE the gated action runs. If it fails, the modal
 * stays open and the action does not start — an unrecorded "acceptance" is
 * worse than no acceptance screen at all, because it would look, from the UI,
 * like the obligation was met.
 *
 * requireAcknowledgement runs `action` immediately if already acknowledged this
 * session (the ledger write already happened once); otherwise it holds the
 * action, opens the modal, and runs it once the box is ticked and the write
 * succeeds. So the click that opens the modal is also, functionally, the click
 * that continues. No double-click.
 */
interface GateCopy {
  documentKey: string;
  heading: string;
  intro: string;
  checkboxLabel: string;
  loadErrorText: string;
  icon?: React.ReactNode;
}

export const useDocumentAcknowledgement = ({
  documentKey,
  heading,
  intro,
  checkboxLabel,
  loadErrorText,
  icon,
}: GateCopy) => {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const [acknowledgedThisSession, setAcknowledgedThisSession] = useState(false);
  const pendingAction = useRef<(() => void) | null>(null);
  const sourceScreenRef = useRef<string | undefined>(undefined);
  // The URL that actually rendered when the modal opened — not a route that
  // 308-redirects. That exact mistake already cost one ledger row its
  // evidential value (source_url recorded as "/signup"). Captured at open
  // time, not at click time, so it can never drift from what was shown.
  const sourceUrlRef = useRef<string | undefined>(undefined);

  const { data, isFetching, isError } = useGetPublicDocumentQuery(documentKey, { skip: !open });
  const document = data?.data;
  const [acceptDocument, { isLoading: isAccepting }] = useAcceptDocumentMutation();

  const requireAcknowledgement = useCallback(
    (action: () => void, sourceScreen?: string) => {
      if (acknowledgedThisSession) {
        action();
        return;
      }
      pendingAction.current = action;
      sourceScreenRef.current = sourceScreen;
      sourceUrlRef.current = typeof window !== "undefined" ? window.location.href : undefined;
      setChecked(false);
      setOpen(true);
    },
    [acknowledgedThisSession]
  );

  const handleConfirm = useCallback(async () => {
    try {
      await acceptDocument({
        key: documentKey,
        source_screen: sourceScreenRef.current,
        source_url: sourceUrlRef.current,
      }).unwrap();
    } catch (err: any) {
      toast.error(err?.data?.message || "Could not record your acceptance. Please try again.");
      return;
    }
    setAcknowledgedThisSession(true);
    setOpen(false);
    const action = pendingAction.current;
    pendingAction.current = null;
    if (action) action();
  }, [acceptDocument, documentKey]);

  const modal = (
    <Dialog open={open} onOpenChange={(next) => !next && setOpen(false)}>
      <DialogContent
        showCloseButton={false}
        // sm:max-w-lg from the shared DialogContent needs an explicit override —
        // without the `!` it wins over anything passed here.
        className="sm:max-w-2xl! max-w-[calc(100%-2rem)]! max-h-[85vh] flex flex-col p-0! gap-0! border-none bg-white dark:bg-(--card-color) rounded-lg overflow-hidden"
        onEscapeKeyDown={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="p-6 pb-4 border-b border-slate-100 dark:border-(--card-border-color)">
          <DialogTitle className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
            {icon || <ShieldAlert className="text-amber-500 shrink-0" size={22} />}
            {heading}
          </DialogTitle>
          <p className="text-sm text-slate-500 dark:text-slate-400">{intro}</p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {isFetching && (
            <div className="flex items-center justify-center gap-2 py-12 text-slate-400">
              <Loader2 className="animate-spin" size={20} />
              <span className="text-sm font-medium">Loading the current terms…</span>
            </div>
          )}
          {isError && !isFetching && (
            <div className="flex items-start gap-2 py-8 text-red-500 text-sm font-semibold">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              {loadErrorText}
            </div>
          )}
          {document && !isFetching && (
            <>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                {document.title} · v{document.version}
              </div>
              <div
                className="legal-document max-w-none text-slate-700 dark:text-slate-300 text-sm"
                dangerouslySetInnerHTML={{ __html: document.body_html }}
              />
            </>
          )}
        </div>

        <div className="p-6 pt-4 border-t border-slate-100 dark:border-(--card-border-color) space-y-4">
          <label className="flex items-start gap-3 cursor-pointer group">
            <Checkbox checked={checked} onCheckedChange={(v) => setChecked(v === true)} className="mt-0.5" disabled={!document} />
            <span className="text-sm text-slate-650 dark:text-slate-300 font-medium leading-relaxed">
              {checkboxLabel}
            </span>
          </label>

          <div className="flex items-center justify-end gap-3">
            <Button variant="outline" onClick={() => setOpen(false)} className="px-4 py-2 text-sm font-bold">
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={!checked || !document || isAccepting} className="px-5 py-2 text-sm font-bold text-white bg-primary hover:bg-primary/90 flex items-center gap-2">
              {isAccepting && <Loader2 className="animate-spin" size={14} />}
              Accept &amp; Continue
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );

  return { requireAcknowledgement, acknowledged: acknowledgedThisSession, modal };
};

/**
 * The Meta / WhatsApp Flow-Down Addendum, before a number connects (04 §2
 * screen 4). Wapzio is a Tech Provider under Meta's terms, which means Meta's
 * own policies have to be put in front of every client before their number
 * connects — until this shipped, nobody had ever been shown this document.
 */
export const useMetaFlowDownGate = () =>
  useDocumentAcknowledgement({
    documentKey: "META_FLOWDOWN",
    heading: "Before you connect a WhatsApp number",
    intro: "Meta requires every client of a Tech Provider to accept the terms below before connecting a number.",
    checkboxLabel:
      "I have read and accept the Meta / WhatsApp Flow-Down Addendum above on behalf of my organisation, and understand that a WhatsApp number cannot be connected without this acceptance.",
    loadErrorText:
      "Could not load the current Meta Flow-Down Addendum. Please close this and try again — a number cannot be connected without it.",
  });
