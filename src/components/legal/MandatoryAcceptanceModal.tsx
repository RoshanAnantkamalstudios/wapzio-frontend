"use client";

import { Button } from "@/src/elements/ui/button";
import { Checkbox } from "@/src/elements/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { ROUTES } from "@/src/constants";
import { useAppSelector } from "@/src/redux/hooks";
import {
  useAcceptOutstandingMutation,
  useGetPrivacyOverviewQuery,
  useGetPublicDocumentQuery,
  type OutstandingDocument,
} from "@/src/redux/api/privacyApi";
import { AlertCircle, Loader2, ScrollText } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

/**
 * Puts an updated Terms / Privacy Policy in front of the account owner and does
 * not let the dashboard be used until it is accepted.
 *
 * WHY THIS EXISTS
 * ---------------
 * The outstanding-documents notice already lived on the Privacy Centre page,
 * and every one of the tenants ignored it, because nothing ever took them
 * there. An acceptance screen nobody is routed to collects no acceptances: on
 * the day this was written 25 of 25 tenants were outstanding on TOS/PRIVACY
 * v2.3. compliance-gate.service.js fails `legal_acceptance_current` for exactly
 * that reason, so enforcement cannot be switched on until this is cleared —
 * which makes the missing prompt, not the missing check, the actual blocker.
 *
 * FAIL-OPEN, DELIBERATELY
 * -----------------------
 * The modal renders only on a successful answer that says documents ARE
 * outstanding. While loading, on a network error, on an unexpected shape — it
 * renders nothing and the dashboard behaves exactly as it does today. A
 * blocking modal that appears when the API is merely unreachable would lock
 * every tenant out of a working product over a transient 502, which is a far
 * worse outcome than a late acceptance.
 *
 * WHO IT MUST NOT ASK
 * -------------------
 *  - agents: staff logins cannot bind the organisation to terms, so asking them
 *    would produce a record that is worthless and a support call that is not.
 *  - impersonated / self-tenant sessions: an acceptance recorded while support
 *    is driving the client's account is a fabricated record of the client's
 *    consent. That is the one failure mode here with real legal downside, so it
 *    is suppressed rather than merely discouraged.
 *  - super_admin: not a tenant.
 */

const SOURCE_SCREEN = "mandatory_acceptance_modal";

/**
 * One document's published text. Split into its own component because the
 * number of outstanding documents is data, and a hook cannot be called in a
 * loop — each panel owns its own fetch.
 *
 * Reports back once the body has actually rendered. The checkbox stays disabled
 * until every document has been displayed at least once, so the ledger row is
 * backed by "both documents were put on screen", not by a tick next to two
 * titles the reader never opened.
 */
const DocumentPanel = ({
  documentKey,
  active,
  onDisplayed,
}: {
  documentKey: string;
  active: boolean;
  onDisplayed: (key: string) => void;
}) => {
  const { data, isFetching, isError } = useGetPublicDocumentQuery(documentKey);
  const document = data?.data;

  useEffect(() => {
    if (active && document) onDisplayed(documentKey);
  }, [active, document, documentKey, onDisplayed]);

  if (!active) return null;

  if (isFetching) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-slate-400">
        <Loader2 className="animate-spin" size={20} />
        <span className="text-sm font-medium">Loading the current document…</span>
      </div>
    );
  }

  if (isError || !document) {
    return (
      <div className="flex items-start gap-2 py-8 text-red-500 text-sm font-semibold">
        <AlertCircle size={18} className="shrink-0 mt-0.5" />
        Could not load this document. Please reload the page — it cannot be accepted unread.
      </div>
    );
  }

  return (
    <>
      <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">
        {document.title} · v{document.version}
      </div>
      <div
        className="legal-document max-w-none text-slate-700 dark:text-slate-300 text-sm"
        dangerouslySetInnerHTML={{ __html: document.body_html }}
      />
    </>
  );
};

const MandatoryAcceptanceModal = () => {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  const isImpersonated = Boolean((session as unknown as { isImpersonated?: boolean })?.isImpersonated);
  const isSelfTenant = Boolean((session as unknown as { isSelfTenant?: boolean })?.isSelfTenant);
  const isAgent = user?.role === "agent";
  const isSuperAdmin = user?.role === "super_admin";

  // Payment is the one flow worth not interrupting: a client part-way through
  // checkout who is bounced into a terms modal loses the payment, not the
  // terms. They will be asked on the next screen they open.
  const isBillingRoute = Boolean(pathname?.startsWith(ROUTES.BillingPlans));

  const shouldAsk = isAuthenticated && !isAgent && !isSuperAdmin && !isImpersonated && !isSelfTenant && !isBillingRoute;

  const { data, isSuccess } = useGetPrivacyOverviewQuery(undefined, { skip: !shouldAsk });

  const outstanding: OutstandingDocument[] = useMemo(
    () => (isSuccess ? data?.data?.acceptances?.outstanding ?? [] : []),
    [isSuccess, data]
  );

  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [displayed, setDisplayed] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [acceptOutstanding, { isLoading: isAccepting }] = useAcceptOutstandingMutation();

  useEffect(() => {
    if (outstanding.length && !outstanding.some((doc) => doc.document_key === activeKey)) {
      setActiveKey(outstanding[0].document_key);
    }
  }, [outstanding, activeKey]);

  const markDisplayed = useMemo(
    () => (key: string) => setDisplayed((prev) => (prev.includes(key) ? prev : [...prev, key])),
    []
  );

  const allDisplayed = outstanding.length > 0 && outstanding.every((doc) => displayed.includes(doc.document_key));

  const handleAccept = async () => {
    try {
      await acceptOutstanding({ source_screen: SOURCE_SCREEN }).unwrap();
    } catch (err) {
      const message = (err as { data?: { message?: string } })?.data?.message;
      toast.error(message || "Could not record your acceptance. Please try again.");
      return;
    }
    // No setOpen(false): acceptOutstanding invalidates the overview, the
    // refetch returns an empty outstanding list, and the modal unmounts on the
    // server's answer rather than on an optimistic local flag. If the write
    // somehow did not stick, the modal correctly comes back.
    toast.success("Thank you — your acceptance has been recorded.");
  };

  if (!shouldAsk || !isSuccess || outstanding.length === 0) return null;

  const titles = outstanding.map((doc) => `${doc.title} (v${doc.version})`).join(" and ");
  const hasMaterialChange = outstanding.some((doc) => doc.is_material_change);

  return (
    <Dialog open>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-2xl! max-w-[calc(100%-2rem)]! max-h-[85vh] flex flex-col p-0! gap-0! border-none bg-white dark:bg-(--card-color) rounded-lg overflow-hidden"
        onEscapeKeyDown={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="p-6 pb-4 border-b border-slate-100 dark:border-(--card-border-color)">
          <DialogTitle className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <ScrollText className="text-primary shrink-0" size={22} />
            We have updated our terms
          </DialogTitle>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Please read and accept the updated {titles} to continue using your account.
          </p>
        </DialogHeader>

        {outstanding.length > 1 && (
          <div className="flex items-center gap-2 px-6 pt-4 flex-wrap">
            {outstanding.map((doc) => {
              const isActive = doc.document_key === activeKey;
              return (
                <button
                  key={doc.document_key}
                  type="button"
                  onClick={() => setActiveKey(doc.document_key)}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    isActive
                      ? "bg-primary text-white"
                      : "bg-slate-100 dark:bg-(--dark-body) text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                  }`}
                >
                  {doc.title}
                  {displayed.includes(doc.document_key) && !isActive && <span className="ml-1.5">✓</span>}
                </button>
              );
            })}
          </div>
        )}

        {hasMaterialChange && (
          <div className="mx-6 mt-4 rounded-md bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
            This update contains material changes to your rights and obligations.
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6">
          {outstanding.map((doc) => (
            <DocumentPanel
              key={doc.document_key}
              documentKey={doc.document_key}
              active={doc.document_key === activeKey}
              onDisplayed={markDisplayed}
            />
          ))}
        </div>

        <div className="p-6 pt-4 border-t border-slate-100 dark:border-(--card-border-color) space-y-4">
          <label className="flex items-start gap-3 cursor-pointer group">
            <Checkbox
              checked={checked}
              onCheckedChange={(v) => setChecked(v === true)}
              className="mt-0.5"
              disabled={!allDisplayed}
            />
            <span className="text-sm text-slate-650 dark:text-slate-300 font-medium leading-relaxed">
              I have read and accept the {titles} on behalf of my organisation.
              {!allDisplayed && outstanding.length > 1 && (
                <span className="block text-xs font-semibold text-slate-400 mt-1">
                  Open each document above before accepting.
                </span>
              )}
            </span>
          </label>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: ROUTES.Landing })}
              className="text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              Log out instead
            </button>
            <Button
              onClick={handleAccept}
              disabled={!checked || isAccepting}
              className="px-5 py-2 text-sm font-bold text-white bg-primary hover:bg-primary/90 flex items-center gap-2"
            >
              {isAccepting && <Loader2 className="animate-spin" size={14} />}
              Accept &amp; Continue
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MandatoryAcceptanceModal;
