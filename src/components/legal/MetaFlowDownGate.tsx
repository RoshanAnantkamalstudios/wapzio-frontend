"use client";

import { Button } from "@/src/elements/ui/button";
import { Checkbox } from "@/src/elements/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { useGetPublicDocumentQuery } from "@/src/redux/api/privacyApi";
import { AlertCircle, Loader2, ShieldAlert } from "lucide-react";
import { useCallback, useRef, useState } from "react";

/**
 * The Meta / WhatsApp Flow-Down Addendum, blocking (04 §2 screen 4).
 *
 * Wapzio is a Tech Provider under Meta's terms, which means Meta's own policies
 * have to be put in front of every client before their number connects — until
 * this shipped, nobody had ever been shown this document. `META_FLOWDOWN` has
 * been published since 3 September and appeared in zero screens.
 *
 * This is the WHOLE mechanism for 07 TASK 3.1: fetch the current published
 * text, block the action behind a checkbox, run the action once acknowledged.
 * It does NOT yet call recordAcceptance (that is 3.2) — "acknowledged" here is
 * in-memory only, reset on reload. Wiring the actual ledger write is the very
 * next step, not a separate feature; this is deliberately shippable on its own
 * so the blocking behaviour can be verified before the write is added on top.
 *
 * Usage — one hook per screen that can start a WABA connection:
 *
 *   const flowDown = useMetaFlowDownGate();
 *   <Button onClick={() => flowDown.requireAcknowledgement(startSignup)}>Connect</Button>
 *   {flowDown.modal}
 *
 * requireAcknowledgement runs `action` immediately if already acknowledged this
 * session; otherwise it holds `action`, opens the modal, and runs it the moment
 * the box is ticked and confirmed — so the click that opened the modal is also,
 * functionally, the click that continues the connection. No double-click.
 */
export const useMetaFlowDownGate = () => {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const [acknowledgedThisSession, setAcknowledgedThisSession] = useState(false);
  const pendingAction = useRef<(() => void) | null>(null);

  const { data, isFetching, isError } = useGetPublicDocumentQuery("META_FLOWDOWN", { skip: !open });
  const document = data?.data;

  const requireAcknowledgement = useCallback(
    (action: () => void) => {
      if (acknowledgedThisSession) {
        action();
        return;
      }
      pendingAction.current = action;
      setChecked(false);
      setOpen(true);
    },
    [acknowledgedThisSession]
  );

  const handleConfirm = useCallback(() => {
    setAcknowledgedThisSession(true);
    setOpen(false);
    const action = pendingAction.current;
    pendingAction.current = null;
    if (action) action();
  }, []);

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
            <ShieldAlert className="text-amber-500 shrink-0" size={22} />
            Before you connect a WhatsApp number
          </DialogTitle>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Meta requires every client of a Tech Provider to accept the terms below before connecting a number.
          </p>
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
              Could not load the current Meta Flow-Down Addendum. Please close this and try again — a
              number cannot be connected without it.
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
              I have read and accept the Meta / WhatsApp Flow-Down Addendum above on behalf of my
              organisation, and understand that a WhatsApp number cannot be connected without this
              acceptance.
            </span>
          </label>

          <div className="flex items-center justify-end gap-3">
            <Button variant="outline" onClick={() => setOpen(false)} className="px-4 py-2 text-sm font-bold">
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={!checked || !document} className="px-5 py-2 text-sm font-bold text-white bg-primary hover:bg-primary/90">
              Accept &amp; Continue
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );

  return { requireAcknowledgement, acknowledged: acknowledgedThisSession, modal };
};
