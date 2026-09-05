"use client";

import { Button } from "@/src/elements/ui/button";
import { Checkbox } from "@/src/elements/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { useAcceptDocumentMutation, useGetPublicDocumentQuery } from "@/src/redux/api/privacyApi";
import { AlertCircle, Loader2, ShieldAlert } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

/**
 * The Meta / WhatsApp Flow-Down Addendum, blocking (04 §2 screen 4).
 *
 * Wapzio is a Tech Provider under Meta's terms, which means Meta's own policies
 * have to be put in front of every client before their number connects — until
 * this shipped, nobody had ever been shown this document. `META_FLOWDOWN` has
 * been published since 3 September and appeared in zero screens.
 *
 * 07 TASK 3.1 built the blocking screen; TASK 3.2 (this) makes "Accept &
 * Continue" actually write the ledger row — POST
 * /privacy/documents/META_FLOWDOWN/accept, sealed into the same hash-chained
 * legal_acceptances table as every other click-wrap. Before this, ticking the
 * box was in-memory only and proved nothing.
 *
 * The write is awaited BEFORE the gated action runs. If it fails, the modal
 * stays open and the connection does not start — an unrecorded "acceptance"
 * is worse than no acceptance screen at all, because it would look, from the
 * UI, like the obligation was met.
 *
 * Usage — one hook per screen that can start a WABA connection:
 *
 *   const flowDown = useMetaFlowDownGate();
 *   <Button onClick={() => flowDown.requireAcknowledgement(startSignup, "waba_connect_page")}>Connect</Button>
 *   {flowDown.modal}
 *
 * requireAcknowledgement runs `action` immediately if already acknowledged this
 * session (the ledger write already happened once); otherwise it holds
 * `action`, opens the modal, and — once the box is ticked, the write succeeds —
 * runs it. So the click that opened the modal is also, functionally, the click
 * that continues the connection. No double-click.
 */
export const useMetaFlowDownGate = () => {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const [acknowledgedThisSession, setAcknowledgedThisSession] = useState(false);
  const pendingAction = useRef<(() => void) | null>(null);
  const sourceScreenRef = useRef<string | undefined>(undefined);
  // The URL that actually rendered when the modal opened — not a route that
  // 308-redirects. That exact mistake already cost one ledger row its
  // evidential value (source_url recorded as "/signup"). Captured at open
  // time, not at click time, so it can never drift from what the tenant saw.
  const sourceUrlRef = useRef<string | undefined>(undefined);

  const { data, isFetching, isError } = useGetPublicDocumentQuery("META_FLOWDOWN", { skip: !open });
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
        key: "META_FLOWDOWN",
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
  }, [acceptDocument]);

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
