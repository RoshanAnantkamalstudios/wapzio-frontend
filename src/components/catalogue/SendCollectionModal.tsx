/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import { useGetContactQuery } from "@/src/redux/api/contactApi";
import { useSendCatalogueCollectionMutation } from "@/src/redux/api/catalogueSettingsApi";
import type { CatalogueCollection } from "@/src/types/catalogue";
import useDebounce from "@/src/utils/hooks/useDebounce";
import { Loader2, Search, Send, User } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface SendCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  collection: CatalogueCollection | null;
}

const SendCollectionModal = ({ isOpen, onClose, collection }: SendCollectionModalProps) => {
  const { t } = useTranslation();

  const [contactSearch, setContactSearch] = useState("");
  const debouncedContactSearch = useDebounce(contactSearch, 400);
  const [selectedContactId, setSelectedContactId] = useState("");
  const [bodyText, setBodyText] = useState("");

  const [sendCollection, { isLoading }] = useSendCatalogueCollectionMutation();

  const { data: contactsData, isFetching: isLoadingContacts } = useGetContactQuery(
    { search: debouncedContactSearch || undefined, limit: 20 },
    { skip: !isOpen },
  );
  // /contacts nests the list under data.contacts next to pagination. Reading data
  // directly hands back that wrapper, whose .length is undefined, so the empty
  // check passes and .map throws — taking the whole page down with it.
  const contacts: any[] = contactsData?.data?.contacts || [];

  // A product list has no template form, so WhatsApp only delivers it inside the
  // 24 hours after the customer writes to you. Picking a contact outside that
  // window used to look like it worked — the send returned a message id and the
  // message went nowhere. Show the window instead of only mentioning it.
  const hoursSinceReply = (contact: any) => {
    if (!contact?.last_incoming_message_at) return null;
    const at = new Date(contact.last_incoming_message_at).getTime();
    if (Number.isNaN(at)) return null;
    return (Date.now() - at) / (60 * 60 * 1000);
  };

  useEffect(() => {
    if (!isOpen) return;
    setContactSearch("");
    setSelectedContactId("");
    setBodyText("");
  }, [isOpen]);

  const handleSend = async () => {
    if (!collection) return;

    if (!selectedContactId) {
      toast.error(t("send_collection_pick_contact", "Pick the contact to send this collection to"));
      return;
    }

    try {
      const res = await sendCollection({
        id: collection._id,
        data: {
          contact_id: selectedContactId,
          body_text: bodyText.trim() || undefined,
        },
      }).unwrap();

      toast.success(res.message || t("collection_sent_success", "Collection sent"));
      onClose();
    } catch (error: any) {
      toast.error(error?.data?.error || error?.data?.message || t("collection_send_failed", "Failed to send collection"));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg! max-w-[calc(100%-2rem)]! dark:bg-(--card-color)! border-none bg-white shadow-2xl">
        <DialogHeader>
          <DialogTitle className="sm:text-2xl text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Send className="text-primary" size={22} />
            {t("send_collection_title", "Send Collection")}
          </DialogTitle>
          <DialogDescription className="text-slate-500 dark:text-slate-400">
            {t(
              "send_collection_desc",
              "Sends {{name}} as a native WhatsApp product list. The contact must have messaged you in the last 24 hours.",
              { name: collection?.name || "" },
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t("send_collection_contact_label", "Contact")}
            </Label>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                value={contactSearch}
                onChange={(e) => setContactSearch(e.target.value)}
                placeholder={t("search_contacts_placeholder", "Search contacts...")}
                className="h-11 pl-9 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
              />
            </div>

            <div className="max-h-52 overflow-y-auto rounded-lg border border-slate-200 dark:border-(--card-border-color) divide-y divide-slate-100 dark:divide-(--card-border-color)">
              {isLoadingContacts ? (
                <div className="flex items-center justify-center gap-2 py-8 text-slate-400">
                  <Loader2 className="animate-spin" size={18} />
                  {t("loading", "Loading...")}
                </div>
              ) : contacts.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-400">{t("no_contacts_found", "No contacts found")}</div>
              ) : (
                contacts.map((contact) => {
                  const selected = selectedContactId === contact._id;
                  const hours = hoursSinceReply(contact);
                  const closed = hours === null || hours > 24;
                  return (
                    <button
                      type="button"
                      key={contact._id}
                      disabled={closed}
                      title={
                        closed
                          ? t(
                              "send_collection_window_closed_hint",
                              "WhatsApp only delivers a product list within 24 hours of the customer messaging you.",
                            )
                          : undefined
                      }
                      onClick={() => setSelectedContactId(contact._id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${closed ? "cursor-not-allowed opacity-50" : selected ? "bg-primary/5" : "hover:bg-slate-50 dark:hover:bg-(--table-hover)"}`}
                    >
                      <div className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center ${selected ? "bg-primary text-white" : "bg-slate-100 dark:bg-(--dark-body) text-slate-400"}`}>
                        <User size={15} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-700 dark:text-slate-200">
                          {contact.name || t("unnamed_contact", "Unnamed")}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">{contact.phone_number}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${closed ? "bg-slate-100 text-slate-400 dark:bg-(--page-body-bg)" : "bg-primary/10 text-primary"}`}>
                        {closed
                          ? t("send_collection_window_closed", "24h window closed")
                          : t("send_collection_window_open", "{{hours}}h left", { hours: Math.max(1, Math.floor(24 - (hours as number))) })}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {t("send_collection_body_label", "Message")}
            </Label>
            <Textarea
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder={t("send_collection_body_placeholder", "Explore our product selection below!")}
              className="min-h-20 dark:bg-(--page-body-bg) dark:border-(--card-border-color)"
            />
          </div>
        </div>

        <DialogFooter className="gap-3 sm:gap-2">
          <Button
            onClick={onClose}
            className="px-6 h-12 rounded-lg font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-(--page-body-bg) dark:hover:bg-(--table-hover)! hover:text-white transition-all"
          >
            {t("cancel", "Cancel")}
          </Button>
          <Button
            onClick={handleSend}
            disabled={isLoading || !selectedContactId}
            className="flex items-center h-12 justify-center gap-2 px-8 rounded-lg bg-primary text-white font-bold disabled:opacity-50 transition-all"
          >
            {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Send size={17} />}
            {t("send", "Send")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SendCollectionModal;
